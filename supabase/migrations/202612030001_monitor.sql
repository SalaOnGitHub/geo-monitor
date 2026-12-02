create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.members (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('reader','editor'))
);
create table public.questions (
  id bigint generated always as identity primary key,
  slot int not null check(slot between 1 and 24),
  version int not null default 1,
  prompt text not null check(length(trim(prompt)) between 12 and 500),
  grp int generated always as ((slot-1)/6) stored,
  topic text generated always as (case when (slot-1)%6<3 then 'Internet' else 'Mobilfunk' end) stored,
  starts date not null default '2000-01-01',
  unique(slot,version)
);
create table public.observations (
  id bigint generated always as identity primary key,
  day date not null, slot int not null, question_id bigint not null references public.questions,
  engine text not null check(engine in ('google','bing','perplexity','gemini')),
  status text not null default 'pending' check(status in ('pending','working','ok','gap')),
  attempts int not null default 0, lease uuid, retry_at timestamptz not null default now(),
  measured_at timestamptz, reason text, evidence jsonb, scores jsonb,
  unique(day,slot,engine)
);
create index observations_series on public.observations(question_id,engine,day);
create table public.measures (
  id bigint generated always as identity primary key, title text not null check(length(trim(title)) between 3 and 160),
  url text not null check(url ~ '^https?://[^[:space:]]+$'), published date not null,
  slots integer[] not null check(cardinality(slots)>0 and array_position(slots,null) is null and slots <@ array[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]),
  created_at timestamptz not null default now()
);
create table public.reports (
  day date primary key, body jsonb not null, created_at timestamptz not null default now(),
  mail_status text not null default 'pending', mail_lease_until timestamptz, sent_at timestamptz
);
create table private.reservations (
  observation_id bigint not null, lease uuid not null primary key, provider text not null,
  month date not null, units int not null check(units>0)
);
alter table public.members enable row level security;
create policy own_membership on public.members for select to authenticated using(user_id=(select auth.uid()));
create function public.team_role() returns text language sql stable security invoker set search_path='' as $$
 select role from public.members where user_id=(select auth.uid())
$$;
do $$
declare tab text;
begin
  foreach tab in array array['questions','observations','measures','reports'] loop
    execute format('alter table public.%I enable row level security',tab);
    execute format('create policy team_read on public.%I for select to authenticated using ((select public.team_role()) is not null)',tab);
    execute format('revoke all on public.%I from anon, authenticated',tab);
    execute format('grant select on public.%I to authenticated',tab);
  end loop;
end $$;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;
grant all on public.members, public.questions, public.observations, public.measures, public.reports to service_role;
grant usage,select on all sequences in schema public to service_role;

create function public.edit_prompt(p_slot int,p_version int,p_prompt text) returns void
language plpgsql security definer set search_path='' as $$
declare latest int; today date := (now() at time zone 'Europe/Vienna')::date;
begin
 if public.team_role() is distinct from 'editor' then raise exception 'Bearbeitungsrecht erforderlich'; end if;
 perform pg_advisory_xact_lock(4267,p_slot);
 select max(version) into latest from public.questions where slot=p_slot;
 if latest is null or latest<>p_version then raise exception 'Frage wurde geändert. Bitte neu laden.'; end if;
 insert into public.questions(slot,version,prompt,starts) values(p_slot,latest+1,trim(p_prompt),today+1);
end $$;
create function public.save_measure(p_title text,p_url text,p_day date,p_slots int[]) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.team_role() is distinct from 'editor' then raise exception 'Bearbeitungsrecht erforderlich'; end if;
 insert into public.measures(title,url,published,slots) values(trim(p_title),p_url,p_day,array(select distinct unnest(p_slots)));
end $$;

create function public.prepare_day(p_day date) returns void language sql set search_path='' as $$
 insert into public.observations(day,slot,question_id,engine)
 select p_day,q.slot,q.id,e from (
   select distinct on (slot) slot,id from public.questions where starts<=p_day
   and grp=((p_day-date '1970-01-01')%4+4)%4 order by slot,version desc
 ) q cross join unnest(array['google','bing','gemini','perplexity']) e
 on conflict(day,slot,engine) do nothing
$$;
create function public.claim_jobs(p_day date) returns setof public.observations
language sql set search_path='' as $$
 with chosen as (
   select id from public.observations where day=p_day and status in('working','pending')
   and retry_at<=now() and attempts<3 order by attempts,id limit 4 for update skip locked
 )
 update public.observations o set status='working',lease=gen_random_uuid(),attempts=attempts+1,retry_at=now()+interval '3 minutes'
 from chosen where o.id=chosen.id returning o.*
$$;
-- Units are integer credits (SerpKite) or thousandths of a dollar (Apify).
create function public.reserve_query(p_id bigint,p_lease uuid,p_provider text,p_units int) returns boolean
language plpgsql security definer set search_path='' as $$
declare cap int; spent int; period date:=date_trunc('month',now() at time zone 'UTC')::date;
begin
 cap:=case p_provider when 'serpkite' then 1000 when 'apify' then 4500 end;
 if cap is null or p_units<=0 then return false; end if;
 perform pg_advisory_xact_lock(hashtext(p_provider));
 if not exists(select 1 from public.observations where id=p_id and lease=p_lease and status='working') then return false; end if;
 if exists(select from private.reservations where lease=p_lease) then return false; end if;
 select coalesce(sum(units),0) into spent from private.reservations where provider=p_provider and month=period;
 if spent+p_units>cap then return false; end if;
 insert into private.reservations values(p_id,p_lease,p_provider,period,p_units);
 return true;
end $$;
create function public.claim_mail(p_day date) returns boolean language plpgsql set search_path='' as $$
begin
 update public.reports set mail_status='sending', mail_lease_until=now()+interval '5 minutes'
 where day=p_day and sent_at is null and (mail_lease_until is null or mail_lease_until<now())
 and created_at>now()-interval '23 hours';
 return found;
end $$;
revoke all on function public.team_role(),public.edit_prompt(int,int,text),public.save_measure(text,text,date,int[]) from public,anon;
grant execute on function public.team_role(),public.edit_prompt(int,int,text),public.save_measure(text,text,date,int[]) to authenticated;
revoke all on function public.prepare_day(date),public.claim_jobs(date),public.reserve_query(bigint,uuid,text,int),public.claim_mail(date) from public,anon,authenticated;
grant execute on function public.prepare_day(date),public.claim_jobs(date),public.reserve_query(bigint,uuid,text,int),public.claim_mail(date) to service_role;

create function public.retry_gaps(p_day date) returns void language sql set search_path='' as $$
 update public.observations set status='pending',attempts=0,retry_at=now(),lease=null,reason=null
 where day=p_day and status='gap' and not exists(select 1 from public.reports where day=p_day)
$$;
revoke all on function public.retry_gaps(date) from public,anon,authenticated;
grant execute on function public.retry_gaps(date) to service_role;
