import React from 'react';

const statuses = ['Reported', 'Under Review', 'In Progress', 'Resolved'];
export const StatusPipelineControl = ({ currentStatus, onChange, updating }) => {
  const current = statuses.indexOf(currentStatus);
  return <div className="flex flex-col gap-3"><p className="text-xs text-slate-500 uppercase tracking-wider">Status workflow</p><div className="grid grid-cols-2 gap-2">
    {statuses.map((status, index) => <button key={status} disabled={updating || Math.abs(index - current) > 1} onClick={() => onChange(status)} className={`p-3 rounded-xl text-xs font-semibold border ${status === currentStatus ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : Math.abs(index-current) <= 1 ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-500/40' : 'bg-slate-900/50 border-slate-800 text-slate-600 cursor-not-allowed'}`}>{status}</button>)}
  </div><p className="text-xs text-slate-600">Move one step forward or back to correct a status.</p></div>;
};
