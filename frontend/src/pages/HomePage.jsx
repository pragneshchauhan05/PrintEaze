import React from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  Printer,
  ShieldCheck,
  ArrowRight,
  Upload,
  Sliders,
  CheckCircle2,
  XCircle,
  Zap,
  Clock,
  Monitor,
  ChevronDown,
} from 'lucide-react';

const FAQS = [
  {
    q: 'Do customers need to create an account or download an app?',
    a: 'No. Customers simply scan your shop QR code with their phone camera, upload their PDF/JPG/PNG, choose print settings, and submit right in the browser.',
  },
  {
    q: 'How does automatic printing work on my shop computer?',
    a: 'Install the lightweight PrintEaze Windows Print Agent once on your shop PC, select your connected printer, and click Print from your dashboard. Documents print automatically without manual downloads.',
  },
  {
    q: 'Which file types are supported?',
    a: 'PrintEaze supports PDF, JPG, JPEG, and PNG documents with built-in file validation to reject unsupported or oversized files.',
  },
  {
    q: 'Are customer documents kept private and secure?',
    a: 'Yes. Every uploaded file is stored in a private storage bucket using short-lived signed URLs and is automatically scheduled for deletion after 24 hours.',
  },
  {
    q: 'Can I manage multiple printers or shops?',
    a: 'Yes. Each shop gets its own unique QR code, owner dashboard, and isolated print queue, all managed from the Super Admin panel.',
  },
];

export function HomePage() {
  return (
    <div
      className="min-h-screen bg-white text-[#0E3B36]"
      style={{ fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}
    >
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#0E3B36]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="bg-[#0E3B36] rounded-lg px-2 py-1 flex items-center justify-center">
              <img src="/logo.png" alt="PrintEaze" className="h-7 w-auto object-contain" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-[#0E3B36]">PrintEaze</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#0E3B36]/80">
            <a href="#workflow" className="hover:text-[#0E3B36]">How it works</a>
            <a href="#compare" className="hover:text-[#0E3B36]">Before &amp; After</a>
            <a href="#board" className="hover:text-[#0E3B36]">Job board</a>
            <a href="#features" className="hover:text-[#0E3B36]">Features</a>
            <a href="#faq" className="hover:text-[#0E3B36]">Questions</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/shop/login"
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-[10px] border border-[#0E3B36]/25 text-sm font-medium text-[#0E3B36] hover:bg-[#0E3B36]/5 transition-colors"
            >
              Shop Login
            </Link>
            <Link
              to="/print/002"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#0E3B36] text-white text-sm font-medium hover:bg-[#092824] transition-colors"
            >
              Start Printing
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero — Rounded Mint Green Container */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <div className="bg-[#7FE0C2] rounded-[28px] px-6 py-12 sm:px-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E3B36]/10 text-[#0E3B36] text-xs font-semibold mb-5">
                <QrCode className="w-3.5 h-3.5" />
                QR-Based Smart Printing Automation
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-semibold leading-[1.04] tracking-[-0.03em] text-[#0E3B36]">
                Get your print shop automated in minutes.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#0E3B36]/85 max-w-xl leading-relaxed">
                PrintEaze turns your shop counter into a fast, queue-free print station. Customers scan your QR, upload their files, and jobs print straight to your Windows printer.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/shop/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] bg-[#0E3B36] text-white font-semibold text-sm hover:bg-[#092824] transition-colors"
                >
                  Open Shop Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#workflow"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] border-2 border-[#0E3B36] text-[#0E3B36] font-semibold text-sm hover:bg-[#0E3B36]/10 transition-colors"
                >
                  See how it works
                </a>
              </div>
              <p className="mt-4 text-xs text-[#0E3B36]/75">
                No customer login required. Works with your existing Windows printer.
              </p>
            </div>

            {/* Tilted Print Card Illustrations */}
            <div className="lg:col-span-5 relative flex items-center justify-center min-h-[260px]">
              <div className="w-56 bg-white rounded-2xl p-5 shadow-sm border border-[#0E3B36]/15 -rotate-6 transform">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#0E3B36]/60">
                    Scan to Print
                  </span>
                  <QrCode className="w-4 h-4 text-[#0E3B36]" />
                </div>
                <div className="h-28 rounded-xl bg-[#0E3B36] flex items-center justify-center text-[#7FE0C2]">
                  <QrCode className="w-16 h-16" />
                </div>
                <div className="mt-3 text-xs font-semibold text-[#0E3B36]">Instant upload • Zero app</div>
              </div>

              <div className="w-48 bg-[#0E3B36] text-white rounded-2xl p-4 shadow-lg rotate-6 transform -ml-14 mt-24">
                <div className="flex items-center gap-2 text-[#7FE0C2] text-xs font-semibold mb-2">
                  <Printer className="w-4 h-4" />
                  Printing Now
                </div>
                <div className="text-sm font-semibold">Report_Final.pdf</div>
                <div className="text-[11px] text-white/70 mt-1">BW • A4 • 2x • Double-sided</div>
                <div className="mt-3 h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-[#7FE0C2]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="workflow" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold leading-tight tracking-[-0.02em]">
              From scan to printed sheet.
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#0E3B36]/75">
              Three simple steps for customers. One click for shop owners.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: QrCode,
                title: '1. Scan shop QR',
                desc: 'Customer scans your counter QR code. Your shop opens instantly in their mobile browser — no login needed.',
              },
              {
                icon: Sliders,
                title: '2. Upload & configure',
                desc: 'Upload PDF, JPG, JPEG, or PNG. Choose B&W or color, paper size, copies, page range, duplex, and pages per sheet.',
              },
              {
                icon: Printer,
                title: '3. One-click print',
                desc: 'The job appears live on your dashboard. Click Print and the Windows Print Agent sends it directly to your printer.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#0E3B36]/15 bg-[#F4FBF8] p-7"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#7FE0C2] text-[#0E3B36] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#0E3B36]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#0E3B36]/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Before vs After */}
        <section id="compare" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em] mb-10">
            Sound familiar?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[24px] border border-[#0E3B36]/15 bg-white p-8">
              <div className="text-xs font-semibold uppercase tracking-wide text-red-700 mb-3">
                Before PrintEaze
              </div>
              <h3 className="text-2xl font-semibold mb-5">WhatsApp &amp; manual downloads slow you down.</h3>
              <ul className="space-y-3 text-sm text-[#0E3B36]/80">
                {[
                  'Asking every customer to send files on WhatsApp or email',
                  'Manually downloading, opening, and re-entering print settings',
                  'Mixing up color, copies, or double-sided requests during rush hours',
                  'Old customer files piling up forever on your shop PC',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[24px] bg-[#7FE0C2]/45 border border-[#0E3B36]/15 p-8">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#0E3B36] mb-3">
                With PrintEaze
              </div>
              <h3 className="text-2xl font-semibold mb-5">Every job arrives ready to print.</h3>
              <ul className="space-y-3 text-sm text-[#0E3B36]/90">
                {[
                  'Unique shop QR opens a clean upload page with zero app install',
                  'All print settings are validated before the request reaches your queue',
                  'One click sends the job straight to your connected Windows printer',
                  'Temporary files are automatically deleted from your PC after printing',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0E3B36] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Dark Job Board Section (#0E3B36) */}
        <section id="board" className="bg-[#0E3B36] text-white py-20 mt-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em]">
                Every print job, on one board.
              </h2>
              <p className="mt-3 text-white/75 text-base sm:text-lg">
                Track every request from Pending to Completed with automatic 3-second queue updates.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { col: 'Pending', count: 2, items: ['PE-84A21C • A4 BW 1x', 'PE-19F0B3 • A4 Color 3x'] },
                { col: 'Queued', count: 1, items: ['PE-513685 • Legal Duplex'] },
                { col: 'Printing', count: 1, items: ['PE-9EB4D3 • Resume.pdf'] },
                { col: 'Completed', count: 8, items: ['PE-2C4C06 • Notes.pdf'] },
              ].map((column) => (
                <div key={column.col} className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm">{column.col}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#7FE0C2] text-[#0E3B36]">
                      {column.count}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {column.items.map((item) => (
                      <div key={item} className="rounded-xl bg-white text-[#0E3B36] p-3 text-xs font-semibold">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em] mb-10">
            Run the whole shop from one app.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Upload, title: 'Smart File Validation', desc: 'Checks actual PDF, JPG, and PNG signatures before accepting any upload.' },
              { icon: Zap, title: 'Auto-Refresh Queue', desc: 'Incoming jobs appear every 3 seconds automatically with filterable status cards.' },
              { icon: Monitor, title: 'Windows Print Agent', desc: 'Lightweight desktop installer with bundled silent PDF printing.' },
              { icon: ShieldCheck, title: 'Private & Secure', desc: 'Short-lived signed URLs, role-locked login, and shop-level data isolation.' },
              { icon: Clock, title: '24-Hour Auto Cleanup', desc: 'Customer documents expire automatically so storage stays clean.' },
              { icon: QrCode, title: 'Printable Shop QR', desc: 'Generate, download, and print your shop poster in one click.' },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="rounded-2xl border border-[#0E3B36]/15 p-6 bg-white">
                  <Icon className="w-5 h-5 text-[#0E3B36] mb-3" />
                  <h3 className="font-semibold text-base text-[#0E3B36]">{feat.title}</h3>
                  <p className="text-sm text-[#0E3B36]/75 mt-1.5 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-center mb-8">
            Good to know.
          </h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[#0E3B36]/15 bg-white px-5 py-4"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-[#0E3B36]">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-[#0E3B36]/75 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="bg-[#7FE0C2] rounded-[28px] px-6 py-14 text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em] text-[#0E3B36]">
              Get your print shop automated.
            </h2>
            <p className="mt-3 text-[#0E3B36]/80 text-base sm:text-lg max-w-xl mx-auto">
              Start accepting QR print orders today with zero customer friction.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/shop/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[10px] bg-[#0E3B36] text-white font-semibold text-sm hover:bg-[#092824] transition-colors"
              >
                Open Shop Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-[10px] border-2 border-[#0E3B36] text-[#0E3B36] font-semibold text-sm hover:bg-[#0E3B36]/10 transition-colors"
              >
                Super Admin
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#0E3B36]/10 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#0E3B36]/70">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#0E3B36] rounded-lg px-2 py-1 flex items-center justify-center">
              <img src="/logo.png" alt="PrintEaze" className="h-6 w-auto object-contain" />
            </div>
            <span className="font-semibold text-[#0E3B36]">PrintEaze</span>
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} PrintEaze. QR-Based Smart Printing Automation.</p>
        </div>
      </footer>
    </div>
  );
}
