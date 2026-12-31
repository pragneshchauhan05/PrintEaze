import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-cocoa/40 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
