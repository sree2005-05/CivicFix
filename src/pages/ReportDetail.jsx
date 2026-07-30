import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, User, Sparkles, Building, Loader2, ExternalLink } from 'lucide-react';
import { useReportDetail } from '../hooks/useReportDetail';
import { useComments } from '../hooks/useComments';
import { StatusBadge } from '../components/reports/StatusBadge';
import { PriorityBadge } from '../components/reports/PriorityBadge';
import { SupportButton } from '../components/reports/SupportButton';
import { VerificationControls } from '../components/reports/VerificationControls';
import { CommentList } from '../components/reports/CommentList';
import { CommentInput } from '../components/reports/CommentInput';
import { ConfidenceBadge } from '../components/reports/ConfidenceBadge';

const DetailSkeleton = () => (
  <div className="resident-experience flex flex-col gap-6 animate-pulse max-w-2xl mx-auto px-4 pt-28 py-6">
    <div className="h-6 w-24 bg-slate-800 rounded-full" />
    <div className="h-64 rounded-2xl bg-slate-800" />
    <div className="flex justify-between gap-4">
      <div className="h-10 w-1/3 bg-slate-800 rounded-xl" />
      <div className="h-10 w-1/4 bg-slate-800 rounded-xl" />
    </div>
    <div className="h-10 w-full bg-slate-800 rounded-xl" />
    <div className="h-4 w-3/4 bg-slate-800 rounded-full" />
    <div className="h-24 w-full bg-slate-800 rounded-2xl" />
  </div>
);

export const ReportDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    report,
    supportCount,
    existsCount,
    resolvedCount,
    loading,
    error,
    refetch: refetchDetail,
  } = useReportDetail(id);

  const { addComment } = useComments(id);

  const handleCommentSubmit = async (text, file) => {
    await addComment(text, file);
    await refetchDetail(); // Refresh details count (e.g. comment count)
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !report) {
    return (
      <div className="resident-experience max-w-2xl mx-auto px-4 pt-28 py-16 flex flex-col items-center gap-4 text-center">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
          <ArrowLeft className="w-6 h-6 text-rose-450" />
        </div>
        <div>
          <h2 className="text-slate-200 font-bold text-lg">Report Not Found</h2>
          <p className="text-slate-500 text-sm mt-1">
            {error || 'This report may have been deleted or does not exist.'}
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 rounded-xl text-sm transition-all"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="resident-experience max-w-2xl mx-auto px-4 pt-28 py-10 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-100">Report Details</h1>
          <p className="text-[11px] text-slate-500">Track and interact with this neighborhood issue</p>
        </div>
      </div>

      {/* Main Report Details */}
      <div className="flex flex-col gap-5 p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-xl backdrop-blur-sm">
        
        {/* Author info & Badges */}
        <div className="flex items-center gap-3 justify-between flex-wrap pb-3 border-b border-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/25 flex items-center justify-center flex-shrink-0 shadow-inner">
              <User className="w-4 h-4 text-emerald-450" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">
                {report.profiles?.name || 'Anonymous Resident'}
              </p>
              <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3 h-3" />
                {formatDate(report.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <StatusBadge status={report.status} />
            <PriorityBadge priority={report.priority} />
          </div>
        </div>

        {/* Report Image */}
        {report.image_url && (
          <div className="rounded-xl overflow-hidden bg-slate-800 border border-slate-850 shadow-inner max-h-[380px] flex items-center justify-center relative group">
            <img
              src={report.image_url}
              alt={report.title}
              className="w-full h-full object-cover"
            />
            {report.ai_confidence && (
              <div className="absolute top-3 right-3 bg-slate-950/70 border border-white/10 px-2.5 py-1 rounded-full text-[10px] font-semibold text-emerald-400 backdrop-blur-md flex items-center gap-1">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <span>AI Auto-Analyzed</span>
              </div>
            )}
          </div>
        )}

        {/* AI Processing info / Confidence Badge */}
        {report.ai_confidence && (
          <div className="p-3 bg-slate-950/45 border border-slate-850/80 rounded-xl">
            <ConfidenceBadge confidence={report.ai_confidence} />
          </div>
        )}

        {/* Info */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-base font-bold text-slate-100 leading-snug">{report.title}</h2>
          <p className="text-sm text-slate-350 leading-relaxed whitespace-pre-wrap">{report.description}</p>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3.5 border-t border-slate-850">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-850 text-slate-400 flex-shrink-0">
              <Building className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Department</p>
              <p className="text-xs font-semibold text-slate-300 mt-0.5">
                {report.department || 'Under Review / Unassigned'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-slate-850 text-slate-400 flex-shrink-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Location</p>
              {report.latitude && report.longitude ? (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${report.latitude},${report.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-350 flex items-center gap-1 hover:underline truncate"
                  >
                    <span>{parseFloat(report.latitude).toFixed(5)}, {parseFloat(report.longitude).toFixed(5)}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                </div>
              ) : (
                <p className="text-xs font-semibold text-slate-400 mt-0.5">Not provided</p>
              )}
            </div>
          </div>
        </div>

        {/* Action row (Category & Support Toggle) */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-850 flex-wrap">
          <span className="px-3 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-750">
            Category: {report.category}
          </span>
          <SupportButton
            reportId={report.id}
            supportCount={supportCount}
          />
        </div>
      </div>

      {/* Verification controls */}
      <VerificationControls
        reportId={report.id}
        existsCount={existsCount}
        resolvedCount={resolvedCount}
        onUpdate={refetchDetail}
      />

      {/* Comments section */}
      <div className="flex flex-col gap-4 mt-2">
        <h3 className="text-sm font-bold text-slate-200">Comment Thread</h3>
        <CommentInput reportId={report.id} onSubmit={handleCommentSubmit} />
        <CommentList reportId={report.id} />
      </div>
    </div>
  );
};
