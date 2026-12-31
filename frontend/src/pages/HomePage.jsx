import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Printer, ShieldCheck, ArrowRight } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full text-center">
        <div className="inline-flex items-center justify-center bg-dark rounded-2xl px-6 py-2 mb-5 shadow-md">
          <img src="/logo.png" alt="PrintEase" className="h-28 sm:h-32 w-auto object-contain" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-dark tracking-tight">
          PrintEase
        </h1>
        <p className="text-slate-600 mt-3 text-base sm:text-lg max-w-lg mx-auto">
          Scan a shop QR code, upload your document, configure print settings, and print instantly — no account required.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/print/SHOP001">
            <Button size="lg" className="w-full sm:w-auto">
              <QrCode className="w-5 h-5" />
              Open Customer Print Flow
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/shop/login">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              <Printer className="w-5 h-5" />
              Shop Owner Dashboard
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <Card className="p-4">
            <QrCode className="w-5 h-5 text-primary mb-2" />
            <h2 className="font-semibold text-dark text-sm">Scan & Upload</h2>
            <p className="text-xs text-slate-500 mt-1">Mobile-first flow for PDF, JPG, JPEG, and PNG files.</p>
          </Card>
          <Card className="p-4">
            <Printer className="w-5 h-5 text-primary mb-2" />
            <h2 className="font-semibold text-dark text-sm">Direct Printing</h2>
            <p className="text-xs text-slate-500 mt-1">Shop owners print in one click via the Windows Print Agent.</p>
          </Card>
          <Card className="p-4">
            <ShieldCheck className="w-5 h-5 text-primary mb-2" />
            <h2 className="font-semibold text-dark text-sm">Private & Secure</h2>
            <p className="text-xs text-slate-500 mt-1">Private storage with automatic 24-hour file cleanup.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
