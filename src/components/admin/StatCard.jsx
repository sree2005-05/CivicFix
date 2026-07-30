import React from 'react';

export const StatCard = ({ label, count, onClick }) => (
  <button onClick={onClick} className="text-left p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors">
    <p className="text-3xl font-bold text-slate-100">{count}</p><p className="text-xs text-slate-500 mt-1">{label}</p>
  </button>
);
