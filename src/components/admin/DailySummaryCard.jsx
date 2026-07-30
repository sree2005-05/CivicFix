import React from 'react';
import { Sparkles } from 'lucide-react';

export const DailySummaryCard = ({ summary, loading = false, error = null }) => (
  <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-emerald-500/10 border border-indigo-500/20">
    <div className="flex gap-2 items-center"><Sparkles className="w-5 h-5 text-indigo-300"/><h2 className="font-bold text-slate-100">Daily AI Summary</h2></div>
    {loading ? <p className="text-sm text-slate-400 mt-3">Loading today’s summary…</p> : error ? <p className="text-sm text-rose-300 mt-3">Unable to load the daily summary. Please try again later.</p> : summary ? <><p className="text-sm leading-relaxed text-slate-300 mt-3">{summary.ai_summary_text}</p><p className="text-xs text-slate-500 mt-3">{summary.new_reports} new · {summary.resolved_reports} resolved · {summary.critical_reports} critical</p></> : <p className="text-sm text-slate-400 mt-3">No daily summary has been generated yet.</p>}
  </div>
);
