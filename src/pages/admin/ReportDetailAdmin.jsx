import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Heart, MessageCircle, ShieldCheck } from 'lucide-react';
import { useReportDetail } from '../../hooks/useReportDetail';
import { useUpdateReportStatus } from '../../hooks/useUpdateReportStatus';
import { StatusBadge } from '../../components/reports/StatusBadge';
import { PriorityBadge } from '../../components/reports/PriorityBadge';
import { StatusPipelineControl } from '../../components/admin/StatusPipelineControl';
import { Button } from '../../components/ui/Button';

export const ReportDetailAdmin = () => {
  const { id } = useParams(); const navigate = useNavigate();
  const { report, supportCount, commentCount, existsCount, resolvedCount, loading, error, refetch } = useReportDetail(id);
  const { updateStatus, updating, error: updateError } = useUpdateReportStatus();
  const changeStatus = async (status) => { if (status !== report.status) { await updateStatus(id, status); refetch(); } };
  if (loading) return <div className="p-8 text-slate-500">Loading report…</div>;
  if (error || !report) return <div className="p-8 text-rose-400">{error || 'Report not found'}</div>;
  return <div className="max-w-4xl mx-auto px-4 py-6"><Button variant="outline" size="sm" onClick={() => navigate('/admin/reports')} icon={ArrowLeft}>All reports</Button><div className="grid lg:grid-cols-[1fr_330px] gap-6 mt-5"><section className="flex flex-col gap-5"><div className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">{report.image_url && <img src={report.image_url} alt={report.title} className="w-full max-h-[440px] object-cover"/>}<div className="p-5"><div className="flex gap-2 mb-3"><StatusBadge status={report.status}/><PriorityBadge priority={report.priority}/></div><h1 className="text-2xl font-bold text-slate-100">{report.title}</h1><p className="text-slate-400 mt-3 whitespace-pre-wrap">{report.description}</p></div></div><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[[Heart, supportCount, 'Supports'], [MessageCircle, commentCount, 'Comments'], [ShieldCheck, existsCount, 'Verified'], [ShieldCheck, resolvedCount, 'Marked resolved']].map(([Icon, count, label]) => <div key={label} className="p-4 bg-slate-900 border border-slate-800 rounded-xl"><Icon className="w-4 h-4 text-emerald-400"/><p className="text-xl font-bold text-slate-100 mt-2">{count}</p><p className="text-xs text-slate-500">{label}</p></div>)}</div></section><aside className="p-5 bg-slate-900 border border-slate-800 rounded-2xl h-fit flex flex-col gap-6"><StatusPipelineControl currentStatus={report.status} onChange={changeStatus} updating={updating}/>{updateError && <p className="text-xs text-rose-400">{updateError}</p>}<div className="border-t border-slate-800 pt-5 text-sm"><p className="text-slate-500">Category</p><p className="text-slate-200 mt-1">{report.category}</p><p className="text-slate-500 mt-4">Department</p><p className="text-slate-200 mt-1">{report.department || 'Unassigned'}</p>{report.latitude && report.longitude && <><p className="text-slate-500 mt-4">Location</p><a className="flex gap-1 text-emerald-400 mt-1" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${report.latitude},${report.longitude}`}><MapPin className="w-4 h-4"/>{Number(report.latitude).toFixed(5)}, {Number(report.longitude).toFixed(5)}</a></>}<p className="text-slate-500 mt-4">Reported by</p><p className="text-slate-200 mt-1">{report.profiles?.name || 'Resident'}</p></div></aside></div></div>;
};
