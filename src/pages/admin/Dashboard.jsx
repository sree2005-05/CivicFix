import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Clock3 } from 'lucide-react';
import { useAdminReports } from '../../hooks/useAdminReports';
import { StatCard } from '../../components/admin/StatCard';
import { DailySummaryCard } from '../../components/admin/DailySummaryCard';
import { useDailySummary } from '../../hooks/useDailySummary';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { fetchStats } = useAdminReports();
  const [stats, setStats] = useState(null);
  const { summary, loading: summaryLoading, error: summaryError } = useDailySummary();
  useEffect(() => { fetchStats().then(setStats).catch(console.error); }, [fetchStats]);
  const cards = [
    ['Total Reports', stats?.total, ''], ['Pending', stats?.reported, 'Reported'], ['Under Review', stats?.underReview, 'Under Review'],
    ['In Progress', stats?.inProgress, 'In Progress'], ['Resolved', stats?.resolved, 'Resolved'], ['Critical Open', stats?.critical, 'critical'],
  ];
  return <div className="max-w-6xl mx-auto px-4 py-6"><div className="flex items-center gap-3 mb-7"><div className="p-3 rounded-xl bg-emerald-500/10"><ClipboardList className="w-6 h-6 text-emerald-400"/></div><div><h1 className="text-2xl font-bold text-slate-100">Authority Dashboard</h1><p className="text-sm text-slate-500">Triage and manage civic reports</p></div></div><DailySummaryCard summary={summary} loading={summaryLoading} error={summaryError}/><div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-5">{cards.map(([label, count, filter]) => <StatCard key={label} label={label} count={count ?? '—'} onClick={() => navigate(filter === 'critical' ? '/admin/reports?priority=Critical' : `/admin/reports${filter ? `?status=${encodeURIComponent(filter)}` : ''}`)}/>)}</div><div className="mt-7 p-5 rounded-2xl bg-slate-900 border border-slate-800 flex gap-3"><Clock3 className="w-5 h-5 text-amber-400 shrink-0"/><p className="text-sm text-slate-400">Review new reports promptly. Every status change notifies the reporting resident automatically.</p></div></div>;
};
