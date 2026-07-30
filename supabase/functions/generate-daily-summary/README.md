# Daily summary deployment

Set `DAILY_SUMMARY_CRON_SECRET` to a strong random value with `supabase secrets set`, then store the same value in Supabase Vault as `daily_summary_cron_secret`. Deploy the function with JWT verification disabled because it authenticates scheduled invocations using `x-cron-secret`:

```sh
supabase functions deploy generate-daily-summary --no-verify-jwt
```

The accompanying `20260730102000_schedule_daily_summary.sql` migration schedules it once each day at 00:05 UTC. It uses Vault so the secret is never committed to the repository.
