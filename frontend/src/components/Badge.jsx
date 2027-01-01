import React from 'react';

const styles = {
  primary: 'bg-[#D5F7EA] text-[#0E3B36] border-[#7FE0C2]',
  success: 'bg-[#7FE0C2]/40 text-[#0E3B36] border-[#32B68E]/40',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-slate-100 text-[#0E3B36]/80 border-slate-200',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
