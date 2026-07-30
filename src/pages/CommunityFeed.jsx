import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, PlusCircle, Loader2, Sparkles } from 'lucide-react';
import { useCommunityFeed } from '../hooks/useCommunityFeed';
import { FeedFilters } from '../components/reports/FeedFilters';
import { ReportPreviewCard } from '../components/reports/ReportPreviewCard';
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
  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    sort: 'newest',
    userLocation: null,
  });

  const {
    reports,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refetch,
  } = useCommunityFeed(filters);

  // Request location when "nearest" sort is chosen
  useEffect(() => {
    if (filters.sort === 'nearest' && !filters.userLocation) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setFilters((prev) => ({
              ...prev,
              userLocation: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              },
            }));
          },
          (err) => {
            console.error('Error getting location for nearest sorting:', err);
            alert('Unable to retrieve your location. Reverting to Newest sorting.');
            setFilters((prev) => ({ ...prev, sort: 'newest' }));
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      } else {
        alert('Geolocation is not supported by your browser. Reverting to Newest sorting.');
        setFilters((prev) => ({ ...prev, sort: 'newest' }));
      }
    }
  }, [filters.sort, filters.userLocation]);

  return (
    <div className="resident-experience max-w-5xl mx-auto px-4 pt-28 py-10 flex flex-col gap-6">
      {/* Header */}
      <div className="rounded-[2rem] bg-[#e5edd8] p-7 flex items-center justify-between shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Community Feed</h1>
          <p className="text-xs text-slate-500 mt-0.5">Browse active reports filed in your city</p>
        </div>
        <Link to="/report">
          <Button variant="primary" size="sm" icon={PlusCircle}>
            Report Issue
          </Button>
        </Link>
      </div>

      {/* Feed Filters */}
      <FeedFilters filters={filters} onChange={setFilters} />

      {/* Loading (initial) */}
      {loading && (
        <div className="flex flex-col gap-4">
          {[1, 2].map((n) => (
            <FeedSkeleton key={n} />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center gap-3 py-12 text-center bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
          <Newspaper className="w-10 h-10 text-rose-500" />
          <p className="text-slate-400 text-sm font-semibold">Could not load community feed.</p>
          <p className="text-slate-600 text-xs">{error}</p>
          <Button variant="outline" size="sm" onClick={refetch} className="mt-2">
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && reports.length === 0 && (
        <div className="flex flex-col items-center gap-5 py-16 text-center bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8">
          <div className="w-16 h-16 rounded-full bg-slate-850 flex items-center justify-center text-slate-500 shadow-inner">
            <Newspaper className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-350 font-bold text-base">No reports match filters</p>
            <p className="text-slate-500 text-xs mt-1 max-w-sm">
              Adjust filters or category choices to find reports, or report a new neighborhood issue!
            </p>
          </div>
          <Link to="/report">
            <Button variant="primary" size="md" icon={PlusCircle}>
              Report First Issue
            </Button>
          </Link>
        </div>
      )}

      {/* Feed Cards */}
      {!loading && !error && reports.length > 0 && (
        <div className="flex flex-col gap-4.5">
          {reports.map((report) => (
            <Link
              key={report.id}
              to={`/report/${report.id}`}
              className="block group cursor-pointer transition-all"
            >
              <ReportPreviewCard report={report} />
            </Link>
          ))}

          {/* Load More Pagination */}
          {hasMore && (
            <div className="flex justify-center mt-3 pt-3 border-t border-slate-850">
              <Button
                variant="outline"
                size="md"
                onClick={loadMore}
                loading={loadingMore}
                className="w-full sm:w-auto px-10 text-xs"
              >
                Load More Reports
              </Button>
            </div>
          )}

          {!hasMore && reports.length >= 20 && (
            <div className="text-center text-[10px] text-slate-650 italic py-4">
              ✨ You&apos;ve reached the end of the feed.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
