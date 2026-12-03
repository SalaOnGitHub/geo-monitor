-- Count usage already reported by a provider alongside local in-flight reservations.
alter table private.reservations add column previously_untracked numeric not null default 0
  check (previously_untracked >= 0);

drop function public.reserve_query(bigint,uuid,text,int);
create function public.reserve_query(p_id bigint, p_lease uuid, p_provider text, p_units int,
  p_observed_usage numeric default 0) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  cap int;
  spent numeric;
  untracked numeric;
  period date := date_trunc('month', now() at time zone 'UTC')::date;
begin
  cap := case p_provider when 'serpkite' then 999 when 'apify' then 4500 end;
  if cap is null or p_units is null or p_units <= 0 or p_observed_usage is null
    or p_observed_usage < 0 or p_observed_usage > cap then return false; end if;
  perform pg_advisory_xact_lock(hashtext(p_provider));
  if not exists(select 1 from public.observations where id=p_id and lease=p_lease and status='working')
    or exists(select 1 from private.reservations where lease=p_lease) then return false; end if;
  select coalesce(sum(units + previously_untracked), 0) into spent from private.reservations
    where provider=p_provider and month=period;
  untracked := greatest(0, p_observed_usage - spent);
  if spent + untracked + p_units > cap then return false; end if;
  insert into private.reservations(observation_id,lease,provider,month,units,previously_untracked)
    values(p_id,p_lease,p_provider,period,p_units,untracked);
  return true;
end $$;
revoke all on function public.reserve_query(bigint,uuid,text,int,numeric) from public,anon,authenticated;
grant execute on function public.reserve_query(bigint,uuid,text,int,numeric) to service_role;
