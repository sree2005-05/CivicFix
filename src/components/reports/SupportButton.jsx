import React from 'react';
import { Heart } from 'lucide-react';
import { useSupport } from '../../hooks/useSupport';

export const SupportButton = ({ reportId, initialSupported = false, supportCount = 0 }) => {
  const { supported, count, toggleSupport, loading } = useSupport(reportId, supportCount);

  return (
    <button
      onClick={(e) => { e.stopPropagation(); toggleSupport(); }}
      disabled={loading}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 disabled:opacity-60 ${
        supported
          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
          : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-rose-500/30 hover:text-rose-400 hover:bg-rose-500/10'
      }`}
    >
      <Heart
        className={`w-3.5 h-3.5 transition-all ${supported ? 'fill-rose-400 text-rose-400 scale-110' : ''}`}
      />
      <span>{count}</span>
    </button>
  );
};
