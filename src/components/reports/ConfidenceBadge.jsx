import React from 'react';
import { Sparkles, AlertTriangle } from 'lucide-react';

export const ConfidenceBadge = ({ confidence }) => {
  const percentage = Math.round(confidence * 100);
  
  // Decide styling based on confidence level
  let badgeColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
  let dotColor = 'bg-emerald-400';
  let severityLabel = 'High';
  
  if (confidence < 0.5) {
    badgeColor = 'bg-rose-500/10 border-rose-500/20 text-rose-400';
    dotColor = 'bg-rose-400';
    severityLabel = 'Low';
  } else if (confidence < 0.8) {
    badgeColor = 'bg-amber-500/10 border-amber-500/20 text-amber-400';
    dotColor = 'bg-amber-400';
    severityLabel = 'Medium';
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">AI Assistant Analysis</span>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${badgeColor}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor} animate-pulse`} />
          <Sparkles className="w-3.5 h-3.5" />
          <span>{percentage}% Confidence ({severityLabel})</span>
        </div>
      </div>
      
      {confidence < 0.5 && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-400 text-xs leading-relaxed">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">Review Recommended</span>
            The AI is not highly confident about this photo. Please double check all fields below and adjust them if necessary.
          </div>
        </div>
      )}
    </div>
  );
};
