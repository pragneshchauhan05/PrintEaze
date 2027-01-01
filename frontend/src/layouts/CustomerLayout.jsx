import React from 'react';
import { Printer } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CustomerLayout({ children, shopCode, shopName }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-dark rounded-lg px-2 py-1 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="PrintEaze" className="h-8 w-auto object-contain" />
            </div>
            <div>
              <div className="font-bold text-dark leading-tight text-sm sm:text-base">
                {shopName || 'PrintEaze'}
              </div>
              <div className="text-[11px] text-slate-500">
                {shopCode ? `Shop ID: ${shopCode}` : 'Smart Printing'}
              </div>
            </div>
          </Link>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-50 text-success border border-green-200">
            No Login Required
          </span>
        </div>
      </header>
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6">{children}</main>
      <footer className="py-4 text-center text-xs text-slate-400">
        Powered by PrintEaze &bull; Secure temporary document storage
      </footer>
    </div>
  );
}
