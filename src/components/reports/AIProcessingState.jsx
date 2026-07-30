import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export const AIProcessingState = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 min-h-[350px] text-center bg-slate-900/40 border border-slate-800/80 rounded-3xl backdrop-blur-xl relative overflow-hidden">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 rounded-full filter blur-3xl" />

      {/* Pulsing Outer Scanning Ring */}
      <div className="relative flex items-center justify-center w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping [animation-duration:2s]" />
        <div className="absolute inset-2 rounded-full border border-teal-500/20 animate-pulse" />
        
        {/* Core Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-950/20">
          <Sparkles className="w-8 h-8 text-emerald-400" />
        </div>
        
        {/* Spinner overlay */}
        <div className="absolute inset-0 rounded-full border-t-2 border-emerald-400 animate-spin" />
      </div>

      <div className="relative z-10 max-w-sm">
        <h3 className="text-lg font-bold text-slate-100 mb-2">
          Analyzing Photo...
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed mb-4">
          Our AI is identifying the issue, choosing the correct category, estimating priority, and mapping the correct municipal department.
        </p>

        {/* Live status feed */}
        <div className="flex flex-col gap-2 max-w-xs mx-auto text-xs text-slate-500 border-t border-slate-800/60 pt-4">
          <div className="flex justify-between items-center">
            <span>Uploading image...</span>
            <span className="text-emerald-400 font-semibold">Done</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Detecting civic visual patterns...</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
              Processing
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Classifying category & priority...</span>
            <span>Pending</span>
          </div>
        </div>
      </div>
    </div>
  );
};
