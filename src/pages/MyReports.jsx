import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, ClipboardList, Loader2 } from 'lucide-react';
import { useReports } from '../hooks/useReports';
import { ReportPreviewCard } from '../components/reports/ReportPreviewCard';
import { Button } from '../components/ui/Button';

const SkeletonCard = () => (
  <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse">
    <div className="flex-shrink-0 w-full sm:w-28 h-40 sm:h-28 rounded-xl bg-slate-800" />
    <div className="flex-1 flex flex-col gap-3 py-2">
      <div className="flex justify-between gap-2">
        <div className="h-4 bg-slate-800 rounded-full w-2/3" />
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-slate-800 rounded-full" />
          <div className="h-5 w-14 bg-slate-800 rounded-full" />
        </div>
      </div>
      <div className="h-3 bg-slate-800/60 rounded-full w-full" />
      <div className="h-3 bg-slate-800/60 rounded-full w-3/4" />
      <div className="flex gap-3 mt-auto">
        <div className="h-3 w-20 bg-slate-800/50 rounded-full" />
        <div className="h-3 w-28 bg-slate-800/50 rounded-full ml-auto" />
      </div>
    </div>
  </div>
);

export const MyReports = () => {
  const { reports, loading, error, fetchMyReports } = useReports();

  useEffect(() => {
    fetchMyReports();
  }, [fetchMyReports]);

  return (
    <div className="resident-experience max-w-2xl mx-auto px-4 pt-28 py-10 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">My Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {reports.length > 0 ? `${reports.length} report${reports.length !== 1 ? 's' : ''} submitted` : 'Track your civic issue submissions'}
          </p>
        </div>
        <Link to="/report">
          <Button variant="primary" size="sm" icon={PlusCircle}>
            New Report
          </Button>
        </Link>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => <SkeletonCard key={n} />)}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <ClipboardList className="w-6 h-6 text-rose-400" />
          </div>
          <div>
            <p className="text-slate-300 font-semibold">Failed to load reports</p>
            <p className="text-slate-500 text-sm mt-1">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchMyReports}>
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && reports.length === 0 && (
        <div className="flex flex-col items-center gap-5 py-16 text-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
              <ClipboardList className="w-9 h-9 text-slate-600" />
            </div>
          </div>
          <div>
            <p className="text-slate-300 font-semibold text-lg">No reports yet</p>
            <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto">
              Help improve your community by reporting civic issues — your first report is just a tap away.
            </p>
          </div>
          <Link to="/report">
            <Button variant="primary" size="md" icon={PlusCircle}>
              Report Your First Issue
            </Button>
          </Link>
        </div>
      )}

      {/* Reports List */}
      {!loading && !error && reports.length > 0 && (
        <div className="flex flex-col gap-3">
          {reports.map((report) => (
            <Link key={report.id} to={`/report/${report.id}`} className="block group">
              <ReportPreviewCard report={report} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
