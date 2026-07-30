import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
Deno.serve(async (request) => {
  const cronSecret = Deno.env.get('DAILY_SUMMARY_CRON_SECRET');
  if (!cronSecret || request.headers.get('x-cron-secret') !== cronSecret) {
    return json({ error: 'Unauthorized' }, 401);
  }
  const url = Deno.env.get('SUPABASE_URL')!;
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const db = createClient(url, key);
  const today = new Date().toISOString().slice(0, 10);
  const start = `${today}T00:00:00.000Z`;
  const end = `${today}T23:59:59.999Z`;
  const { data: reports, error } = await db.from('reports').select('category, priority, status').gte('created_at', start).lte('created_at', end);
  if (error) return json({ error: error.message }, 500);
  const rows = reports || [];
  const breakdown = rows.reduce((acc: Record<string, number>, row) => ({ ...acc, [row.category]: (acc[row.category] || 0) + 1 }), {});
  const counts = { new_reports: rows.length, resolved_reports: rows.filter((r) => r.status === 'Resolved').length, critical_reports: rows.filter((r) => r.priority === 'Critical').length };
  const fallback = `${counts.new_reports} new reports, ${counts.resolved_reports} resolved, and ${counts.critical_reports} critical issues today.`;
  let summary = fallback;
  const geminiKey = Deno.env.get('GEMINI_API_KEY') || Deno.env.get('ANTIGRAVITY_API_KEY');
  if (geminiKey) { try { const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${geminiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: `Write one concise civic-operations digest from this data. Do not invent facts: ${JSON.stringify({ ...counts, category_breakdown: breakdown })}` }] }] }) }); const data = await response.json(); summary = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || fallback; } catch (_) {} }
  const { error: writeError } = await db.from('daily_summaries').upsert({ summary_date: today, ...counts, category_breakdown: breakdown, ai_summary_text: summary }, { onConflict: 'summary_date' });
  return writeError ? json({ error: writeError.message }, 500) : json({ summary });
});
