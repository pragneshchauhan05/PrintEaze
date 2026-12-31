import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border-2 border-cocoa shadow-sm ${className}`}>
      {children}
    </div>
  );
}
