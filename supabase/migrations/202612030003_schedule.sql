create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists supabase_vault with schema vault;

create function private.tick() returns void language plpgsql security definer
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
 elsif exists(select 1 from public.reports where day=(now() at time zone 'Europe/Vienna')::date and sent_at is not null) then return; end if;
 perform net.http_post(url:=rtrim(base_url,'/')||'/functions/v1/monitor',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||token),
   body:=jsonb_build_object('action',action),timeout_milliseconds:=125000);
end $$;
revoke all on function private.tick() from public,anon,authenticated;
select cron.schedule('geo-monitor-vienna','* * * * *','select private.tick()');
