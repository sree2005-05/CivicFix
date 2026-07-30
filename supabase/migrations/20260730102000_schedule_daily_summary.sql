-- Run after adding the DAILY_SUMMARY_CRON_SECRET to both Edge Function secrets
-- and Supabase Vault (as daily_summary_cron_secret). The job runs at 00:05 UTC.
select cron.unschedule(jobid)
from cron.job
where jobname = 'generate-daily-summary';

select cron.schedule(
  'generate-daily-summary',
  '5 0 * * *',
  $$
    select net.http_post(
      url := 'https://wpbduosrsvtoeyulzwfo.supabase.co/functions/v1/generate-daily-summary',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'daily_summary_cron_secret')
      ),
      body := '{}'::jsonb
    ) as request_id;
  $$
);
