import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, MapPin, Clock, User, PlusCircle } from 'lucide-react';
import { useReports } from '../hooks/useReports';
import { StatusBadge } from '../components/reports/StatusBadge';
import { PriorityBadge } from '../components/reports/PriorityBadge';
import { Button } from '../components/ui/Button';

const FeedSkeleton = () => (
  <div className="flex flex-col gap-4 p-5 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-slate-800 flex-shrink-0" />
      <div className="flex flex-col gap-1.5">
        <div className="h-3 w-24 bg-slate-800 rounded-full" />
        <div className="h-2.5 w-16 bg-slate-800/60 rounded-full" />
      </div>
    </div>
    <div className="h-40 rounded-xl bg-slate-800" />
    <div className="flex flex-col gap-2">
      <div className="h-4 w-3/4 bg-slate-800 rounded-full" />
      <div className="h-3 w-full bg-slate-800/60 rounded-full" />
      <div className="h-3 w-5/6 bg-slate-800/60 rounded-full" />
    </div>
  </div>
);

export const CommunityFeed = () => {
  const { feedReports, loading, error, fetchAllReports } = useReports();

  useEffect(() => {
    fetchAllReports();
  }, [fetchAllReports]);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Community Feed</h1>
          <p className="text-xs text-slate-500 mt-0.5">Reports from citizens in your area</p>
        </div>
        <Link to="/report">
          <Button variant="primary" size="sm" icon={PlusCircle}>
            Report
          </Button>
        </Link>
      </div>

      {/* Placeholder notice */}
      <div className="px-4 py-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs leading-relaxed">
        <strong>Stage 1 Preview:</strong> Support and comment interactions will be enabled in Stage 2. Browse all civic reports below.
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col gap-4">
          {[1, 2].map((n) => <FeedSkeleton key={n} />)}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Newspaper className="w-10 h-10 text-slate-600" />
          <p className="text-slate-400 text-sm">Could not load community feed.</p>
          <Button variant="outline" size="sm" onClick={fetchAllReports}>Retry</Button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && feedReports.length === 0 && (
        <div className="flex flex-col items-center gap-5 py-16 text-center">
          <Newspaper className="w-12 h-12 text-slate-600" />
          <div>
            <p className="text-slate-300 font-semibold">No reports yet</p>
            <p className="text-slate-500 text-sm mt-1">Be the first to report a civic issue in your area!</p>
          </div>
          <Link to="/report">
            <Button variant="primary" size="md" icon={PlusCircle}>
              Report First Issue
            </Button>
          </Link>
        </div>
      )}

      {/* Feed Cards */}
      {!loading && !error && feedReports.length > 0 && (
        <div className="flex flex-col gap-4">
          {feedReports.map((report) => (
            <div key={report.id} className="flex flex-col gap-3 p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all duration-300">
              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-600/30 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    {report.profiles?.name || 'Anonymous Resident'}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(report.created_at)}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <StatusBadge status={report.status} />
                  <PriorityBadge priority={report.priority} />
                </div>
              </div>

              {/* Image */}
              {report.image_url && (
                <div className="rounded-xl overflow-hidden bg-slate-800 h-48">
                  <img
                    src={report.image_url}
                    alt={report.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              )}

              {/* Content */}
              <div>
                <h3 className="text-base font-semibold text-slate-100 mb-1">{report.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{report.description}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 border-t border-slate-800">
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                  {report.category}
                </span>
                {report.latitude && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {parseFloat(report.latitude).toFixed(3)}, {parseFloat(report.longitude).toFixed(3)}
                  </span>
                )}
                {/* Future: Support / Comment buttons (Stage 2) */}
                <div className="ml-auto flex gap-2 opacity-40 cursor-not-allowed select-none">
                  <span className="text-xs">👍 Support (Stage 2)</span>
                  <span className="text-xs">💬 Comment (Stage 2)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
