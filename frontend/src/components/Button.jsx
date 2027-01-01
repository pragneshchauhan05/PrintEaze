import React from 'react';

const variants = {
  primary: 'bg-[#0E3B36] hover:bg-[#092824] text-white shadow-sm',
  secondary: 'bg-white hover:bg-[#D5F7EA]/50 text-[#0E3B36] border border-[#0E3B36]/25',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
  ghost: 'hover:bg-[#D5F7EA]/50 text-[#0E3B36]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
