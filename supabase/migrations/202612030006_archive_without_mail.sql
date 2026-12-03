-- A dashboard-only report is complete as soon as its archive has been saved.
create or replace function private.tick() returns void language plpgsql security definer
set search_path='' as $$
declare local_time time := (now() at time zone 'Europe/Vienna')::time;
 action text; base_url text; token text;
begin
 if local_time >= time '06:15' and local_time < time '07:25' then action:='measure';
 elsif local_time >= time '07:30' and local_time < time '08:30' then action:='report';
 else return; end if;
 select decrypted_secret into base_url from vault.decrypted_secrets where name='geo_monitor_project_url';
 select decrypted_secret into token from vault.decrypted_secrets where name='geo_monitor_cron_secret';
 if base_url is null or token is null then return; end if;
 if action='measure' then
   perform public.prepare_day((now() at time zone 'Europe/Vienna')::date);
   if not exists(select 1 from public.observations where day=(now() at time zone 'Europe/Vienna')::date and status in ('pending','working') and retry_at<=now() and attempts<3) then return; end if;
 elsif exists(select 1 from public.reports where day=(now() at time zone 'Europe/Vienna')::date and (sent_at is not null or mail_status='unconfigured')) then return; end if;
 perform net.http_post(url:=rtrim(base_url,'/')||'/functions/v1/monitor',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||token),
   body:=jsonb_build_object('action',action),timeout_milliseconds:=125000);
end $$;
