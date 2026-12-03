-- Keep existing reservations and function permissions when lowering the monthly cap.
create or replace function public.reserve_query(p_id bigint,p_lease uuid,p_provider text,p_units int) returns boolean
language plpgsql security definer set search_path='' as $$
declare cap int; spent int; period date:=date_trunc('month',now() at time zone 'UTC')::date;
begin
 cap:=case p_provider when 'serpkite' then 999 when 'apify' then 4500 end;
 if cap is null or p_units<=0 then return false; end if;
 perform pg_advisory_xact_lock(hashtext(p_provider));
 if not exists(select 1 from public.observations where id=p_id and lease=p_lease and status='working') then return false; end if;
 if exists(select from private.reservations where lease=p_lease) then return false; end if;
 select coalesce(sum(units),0) into spent from private.reservations where provider=p_provider and month=period;
 if spent+p_units>cap then return false; end if;
 insert into private.reservations values(p_id,p_lease,p_provider,period,p_units);
 return true;
end $$;
