-- Revisa cada 5 minutos si hay avisos de hábitos que enviar.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'habitos-avisos',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://pueazivfmzlfmhyqfkij.supabase.co/functions/v1/habitos-avisos',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron', (select valor from public.habitos_config where clave = 'cron')
    ),
    body := '{"accion":"enviar"}'::jsonb,
    timeout_milliseconds := 20000
  );
  $$
);
