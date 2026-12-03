-- Integration checks for a migrated, isolated Supabase database.
begin;
insert into auth.users(id,email) values
 ('00000000-0000-4000-8000-000000000001','editor@example.invalid'),
 ('00000000-0000-4000-8000-000000000002','reader@example.invalid'),
 ('00000000-0000-4000-8000-000000000003','outsider@example.invalid');
insert into public.members values
 ('00000000-0000-4000-8000-000000000001','editor'),
 ('00000000-0000-4000-8000-000000000002','reader');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
do $$ begin
 if (select count(*) from public.questions)<>0 then raise exception 'Outsider sees panel'; end if;
 if has_function_privilege(current_user,'public.reserve_query(bigint,uuid,text,int,numeric)','EXECUTE') then raise exception 'Public quota writer'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
do $$ begin
 if (select count(*) from public.questions)<>24 then raise exception 'Reader missing panel'; end if;
 begin
  perform public.edit_prompt(1,1,'Wie finde ich Glasfaser in Österreich?');
  raise exception 'Reader allowed to write' using errcode='23514';
 exception when raise_exception then
  if sqlerrm<>'Bearbeitungsrecht erforderlich' then raise; end if;
 end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
select public.edit_prompt(1,1,'Wie finde ich Glasfaser in Österreich?');
select public.save_measure('Tarifseite aktualisiert','https://example.invalid/internet',current_date,array[1,1,7]);
do $$ begin
 if (select count(*) from public.questions where slot=1)<>2 then raise exception 'Missing version history'; end if;
 if (select cardinality(slots) from public.measures limit 1)<>2 then raise exception 'Duplicate measure slots'; end if;
end $$;
reset role;
set local role service_role;
select public.prepare_day('2026-03-28'::date+i) from generate_series(0,3) i;
select public.prepare_day('2026-03-28');
do $$
declare j public.observations%rowtype;
begin
 if (select count(*) from public.observations where day between '2026-03-28' and '2026-03-31')<>96 then raise exception 'Duplicate or missing jobs'; end if;
 if (select count(distinct slot) from public.observations where day between '2026-03-28' and '2026-03-31')<>24 then raise exception 'Incomplete rotation'; end if;
 select * into j from public.claim_jobs('2026-03-28') limit 1;
 if public.reserve_query(j.id,j.lease,'serpkite',1000) then raise exception '1000-credit reservation accepted'; end if;
 if not public.reserve_query(j.id,j.lease,'serpkite',1,998) then raise exception 'Last credit refused'; end if;
 if public.reserve_query(j.id,j.lease,'serpkite',1) then raise exception 'Duplicate reservation'; end if;
 select * into j from public.claim_jobs('2026-03-28') limit 1;
 if public.reserve_query(j.id,j.lease,'serpkite',1,998) then raise exception 'Stale provider reading reused last credit'; end if;
 if public.reserve_query(j.id,j.lease,'serpkite',1) then raise exception 'Budget exceeded'; end if;
 insert into public.reports(day,body) values ('2026-03-28','{}');
 if not public.claim_mail('2026-03-28') or public.claim_mail('2026-03-28') then raise exception 'Mail lease broken'; end if;
end $$;
rollback;
