import React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = [
  'Roads', 'Sanitation', 'Electricity', 'Water Supply',
  'Public Safety', 'Parks', 'Disaster Management', 'Others',
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'most_supported', label: 'Most Supported' },
];

const priorityColors = {
  Low: 'border-slate-600 text-slate-400 bg-slate-800/60',
  Medium: 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10',
  High: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  Critical: 'border-rose-500/40 text-rose-400 bg-rose-500/10',
};

export const FeedFilters = ({ filters, onChange }) => {
  const hasActiveFilters = filters.category || filters.priority || filters.sort !== 'newest';

  const set = (key, value) => onChange({ ...filters, [key]: value });
  const clear = () => onChange({ category: '', priority: '', sort: 'newest' });

  return (
    <div className="flex flex-col gap-3">
      {/* Sort tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => set('sort', opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filters.sort === opt.value
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {hasActiveFilters && (
          <button
            onClick={clear}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => set('category', filters.category === cat ? '' : cat)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
              filters.category === cat
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Priority chips */}
      <div className="flex flex-wrap gap-1.5">
        {PRIORITIES.map(p => (
          <button
            key={p}
            onClick={() => set('priority', filters.priority === p ? '' : p)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
              filters.priority === p
                ? priorityColors[p]
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};
