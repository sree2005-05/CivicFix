import React from 'react';

export const TextArea = React.forwardRef(({
  label,
  error,
  rows = 4,
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`w-full px-4 py-3 rounded-xl bg-slate-900 border text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-300 ${
          error
            ? 'border-rose-500/50 focus:ring-rose-500/30 focus:border-rose-500'
            : 'border-slate-800 focus:ring-emerald-500/20 focus:border-emerald-500/80 hover:border-slate-700'
        }`}
        {...props}
      />
      {error && (
        <span className="text-xs text-rose-400 mt-0.5">{error}</span>
      )}
    </div>
  );
});

TextArea.displayName = 'TextArea';
