import React from 'react';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  ...props
}) => {
  return (
    <div
      className={`glass-card rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect ? 'hover:-translate-y-1 hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-950/10' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
