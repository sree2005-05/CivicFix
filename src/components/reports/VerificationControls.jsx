import React from 'react';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useVerification } from '../../hooks/useVerification';

export const VerificationControls = ({ reportId, existsCount = 0, resolvedCount = 0, onUpdate }) => {
  const { userVerification, verify, loading } = useVerification(reportId, onUpdate);

  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm">
      <div className="flex flex-col gap-1">
        <h4 className="text-xs font-semibold text-slate-350 uppercase tracking-wider">Community Verification</h4>
        <p className="text-[11px] text-slate-500 leading-normal">
          Help authorities prioritize. Confirm if this issue is still active or has been resolved.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5 mt-1">
        {/* Still happening button */}
        <button
          onClick={() => verify('exists')}
          disabled={loading}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-300 disabled:opacity-60 flex-1 min-w-[140px] justify-center ${
            userVerification === 'exists'
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500/25'
              : 'bg-slate-800/45 border-slate-800 text-slate-400 hover:border-amber-500/30 hover:text-amber-400 hover:bg-amber-500/5'
          }`}
        >
          {loading && userVerification !== 'resolved' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <AlertCircle className={`w-3.5 h-3.5 ${userVerification === 'exists' ? 'text-amber-400 fill-amber-500/10' : ''}`} />
          )}
          <span>Still Happening ({existsCount})</span>
        </button>

        {/* Resolved button */}
        <button
          onClick={() => verify('resolved')}
          disabled={loading}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-300 disabled:opacity-60 flex-1 min-w-[140px] justify-center ${
            userVerification === 'resolved'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
              : 'bg-slate-800/45 border-slate-800 text-slate-400 hover:border-emerald-500/30 hover:text-emerald-400 hover:bg-emerald-500/5'
          }`}
        >
          {loading && userVerification !== 'exists' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle className={`w-3.5 h-3.5 ${userVerification === 'resolved' ? 'text-emerald-400 fill-emerald-500/10' : ''}`} />
          )}
          <span>Fixed / Resolved ({resolvedCount})</span>
        </button>
      </div>
      
      {userVerification && (
        <p className="text-[10px] text-slate-500 text-center italic mt-0.5">
          You marked this issue as {userVerification === 'exists' ? 'still happening' : 'resolved'}. Click again to remove your vote.
        </p>
      )}
    </div>
  );
};
