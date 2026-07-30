import React from 'react';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { MapPin, Clock, Tag, Heart, MessageSquare } from 'lucide-react';

export const ReportPreviewCard = ({ report }) => {
  const formattedDate = report.created_at
    ? new Date(report.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Unknown date';

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-emerald-500/20 hover:bg-slate-900 transition-all duration-300 hover:-translate-y-0.5 group">
      {/* Image Thumbnail */}
      <div className="flex-shrink-0 w-full sm:w-28 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-800">
        {report.image_url ? (
          <img
            src={report.image_url}
            alt={report.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <Tag className="w-8 h-8" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-semibold text-slate-100 leading-snug line-clamp-2">
            {report.title}
          </h3>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <StatusBadge status={report.status} />
            <PriorityBadge priority={report.priority} />
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
          {report.description}
        </p>

        <div className="flex items-center gap-3 mt-auto flex-wrap text-xs text-slate-500">
          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-850 text-slate-400">
            <Tag className="w-3 h-3 text-slate-500" />
            {report.category}
          </span>
          {report.latitude && report.longitude && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-600" />
              {parseFloat(report.latitude).toFixed(3)},{' '}
              {parseFloat(report.longitude).toFixed(3)}
            </span>
          )}
          {report.support_count !== undefined && (
            <span className="flex items-center gap-1 text-slate-400">
              <Heart className="w-3 h-3 text-rose-450 fill-rose-500/10" />
              {report.support_count}
            </span>
          )}
          {report.comment_count !== undefined && (
            <span className="flex items-center gap-1 text-slate-400">
              <MessageSquare className="w-3 h-3 text-indigo-400 fill-indigo-500/10" />
              {report.comment_count}
            </span>
          )}
          <span className="flex items-center gap-1 ml-auto">
            <Clock className="w-3 h-3 text-slate-600" />
            {formattedDate}
          </span>
        </div>
      </div>
    </div>
  );
};
