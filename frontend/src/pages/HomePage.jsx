import React, { useEffect, useRef, useState } from 'react';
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

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function HomePage() {
  const [isBw, setIsBw] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [isTwoUp, setIsTwoUp] = useState(false);
  const [isDuplex, setIsDuplex] = useState(false);

  return (
    <div
      className="min-h-screen bg-white text-[#0E3B36]"
      style={{ fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}
    >
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center"
          >
            <img src="/logo-wordmark.png" alt="printeaze" className="h-9 sm:h-10 w-auto object-contain" />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#0E3B36]">
            <a href="#workflow" className="hover:opacity-70 transition-opacity">How it works</a>
            <a href="#compare" className="hover:opacity-70 transition-opacity">Before &amp; After</a>
            <a href="#board" className="hover:opacity-70 transition-opacity">Job board</a>
            <a href="#features" className="hover:opacity-70 transition-opacity">Features</a>
            <a href="#faq" className="hover:opacity-70 transition-opacity">Questions</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-[10px] border border-[#0E3B36]/25 text-sm font-semibold text-[#0E3B36] hover:bg-[#0E3B36]/5 transition-colors"
            >
              Contact
            </a>
            <Link
              to="/shop/login"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#0E3B36] text-white text-sm font-semibold hover:bg-[#092824] transition-colors"
            >
              Shop Login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero — Wide Rounded Mint Green Container (Bleedfy Style) */}
        <section className="max-w-[1400px] mx-auto px-3 sm:px-5 pt-1 pb-16">
          <div className="relative bg-[#7FE0C2] rounded-[28px] px-7 py-12 sm:px-14 sm:py-16 lg:px-20 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden min-h-[540px]">
            <div className="lg:col-span-6 relative z-10">
              <h1 className="text-4xl sm:text-6xl lg:text-[74px] font-semibold leading-[1.03] tracking-[-0.035em] text-[#0E3B36]">
                Get your print shop automated in minutes.
              </h1>
              <p className="mt-6 text-base sm:text-[18px] text-[#0E3B36]/85 max-w-lg leading-relaxed">
                PrintEaze turns your shop counter into a fast, queue-free print station. Customers scan your QR, upload their files, and jobs print straight to your Windows printer.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="https://wa.me/917990633005?text=I%20want%20to%20try%20PrintEaze"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[10px] bg-[#0E3B36] text-white font-semibold text-[15px] hover:bg-[#092824] transition-colors"
                >
                  Try it free
                </a>
                <a
                  href="#workflow"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[10px] border border-[#0E3B36]/40 text-[#0E3B36] font-semibold text-[15px] hover:bg-[#0E3B36]/10 transition-colors"
                >
                  Watch it work
                </a>
              </div>
              <p className="mt-6 text-[13px] text-[#0E3B36]/75 max-w-md leading-relaxed">
                No customer login required. Works with your existing Windows printer and PrintEaze Desktop Agent.
              </p>
            </div>

            {/* Playful Collage of Print Objects */}
            <div className="lg:col-span-6 relative h-[380px] sm:h-[440px] flex items-center justify-center select-none">
              {/* Poster Card */}
              <div className="absolute left-2 sm:left-6 top-6 w-48 sm:w-56 h-64 sm:h-72 bg-[#C8F2E5] rounded-md shadow-md -rotate-6 overflow-hidden border border-[#0E3B36]/10 flex flex-col justify-between">
                <div className="p-4 relative">
                  <div className="text-xl font-bold text-[#0E3B36] leading-tight">
                    Scan &amp;<br />Print
                  </div>
                  <div className="absolute right-4 top-12 w-16 h-16 rounded-full bg-[#F5B041]" />
                </div>
                <div className="relative h-28 bg-[#0E3B36]">
                  <div className="w-full h-10 bg-[#32B68E] rounded-b-[100%] -mt-5 opacity-90" />
                  <div className="px-4 pt-3 text-white text-[11px] font-semibold">
                    Instant PDF Upload
                    <div className="text-white/60 font-normal">Shop Counter Queue</div>
                  </div>
                </div>
              </div>

              {/* Postcard Top Right */}
              <div className="absolute right-0 sm:right-4 top-2 w-44 sm:w-52 h-32 bg-[#0E3B36] rounded-md shadow-md rotate-6 overflow-hidden p-3.5 text-white border border-white/20">
                <div className="text-lg font-bold leading-tight">
                  Color &amp;<br />B&amp;W
                </div>
                <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full border-[10px] border-[#7FE0C2]" />
                <div className="absolute right-2 bottom-2 w-10 h-10 rounded-full bg-[#F5B041]" />
                <div className="mt-7 text-[10px] text-white/75">A4 • A3 • Duplex</div>
              </div>

              {/* Round Sticker 1 */}
              <div className="absolute left-[46%] top-[36%] w-16 h-16 rounded-full bg-[#E8FBF5] border-4 border-white shadow-md flex items-center justify-center text-xs font-bold text-[#0E3B36] -rotate-12">
                PDF
              </div>

              {/* Round Sticker 2 */}
              <div className="absolute right-[24%] top-[32%] w-16 h-16 rounded-full bg-[#32B68E] border-4 border-white shadow-md flex items-center justify-center text-white text-2xl rotate-12">
                ★
              </div>

              {/* Warm Amber Menu / Flyer Card */}
              <div className="absolute right-1 sm:right-6 bottom-12 w-32 sm:w-36 h-44 bg-[#F5B74B] rounded-md shadow-md rotate-12 p-3 flex flex-col items-center justify-between text-[#0E3B36]">
                <div className="text-center font-bold text-sm leading-tight mt-1">
                  Print<br />Settings
                </div>
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                  <Printer className="w-7 h-7 text-[#0E3B36]" />
                </div>
                <div className="text-[10px] font-semibold">1–99 copies</div>
              </div>

              {/* Small Dark QR Badge */}
              <div className="absolute left-[36%] bottom-16 w-14 h-14 rounded-xl bg-[#0E3B36] border-2 border-white shadow-md flex items-center justify-center text-[#F5B74B] -rotate-6">
                <QrCode className="w-8 h-8" />
              </div>

              {/* Floating "Ready to print" white pill peeking from bottom */}
              <div className="absolute -bottom-12 left-[24%] sm:left-[26%] w-64 bg-white rounded-2xl shadow-lg px-5 py-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#32B68E] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-base text-[#0E3B36]">Ready to print</div>
                  <div className="text-[11px] text-[#0E3B36]/60">Direct to Windows printer</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Print Showcase Row (Bleedfy "Sell what you print." Style) */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 pb-16">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl lg:text-[52px] font-semibold tracking-[-0.025em] text-[#0E3B36] mb-8">
              Print anything, in seconds.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {[
              {
                label: 'Resumes',
                bg: 'bg-[#DCE7E3]',
                art: (
                  <div className="w-20 h-24 rounded bg-white shadow-md -rotate-3 p-2.5 flex flex-col justify-between">
                    <div className="h-2 w-10 rounded bg-[#0E3B36]" />
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full rounded bg-[#7FE0C2]" />
                      <div className="h-1.5 w-4/5 rounded bg-[#0E3B36]/20" />
                      <div className="h-1.5 w-full rounded bg-[#0E3B36]/20" />
                      <div className="h-1.5 w-2/3 rounded bg-[#0E3B36]/20" />
                    </div>
                  </div>
                ),
              },
              {
                label: 'Stickers',
                bg: 'bg-[#EAE4DC]',
                art: (
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <div className="absolute left-0 top-1 w-12 h-12 rounded-full bg-[#2563EB] border-2 border-white shadow-sm" />
                    <div className="absolute right-0 top-0 w-12 h-12 rounded-lg bg-[#7FE0C2] border-2 border-white shadow-sm flex items-center justify-center text-[10px] font-bold text-[#0E3B36]">
                      hello
                    </div>
                    <div className="absolute bottom-0 right-2 w-11 h-11 rounded-full bg-[#E5533D] border-2 border-white shadow-sm" />
                  </div>
                ),
              },
              {
                label: 'Documents',
                bg: 'bg-[#E5CEAD]',
                art: (
                  <div className="flex items-end gap-1.5">
                    <div className="w-12 h-16 rounded bg-[#F5B74B] shadow-md p-1.5 flex flex-col justify-between">
                      <div className="h-1.5 w-6 rounded bg-[#0E3B36]" />
                      <div className="h-1 w-full rounded bg-[#0E3B36]/30" />
                    </div>
                    <div className="w-12 h-20 rounded bg-[#0E3B36] shadow-md p-1.5 flex flex-col justify-between">
                      <div className="h-1.5 w-7 rounded bg-[#7FE0C2]" />
                      <div className="h-1 w-full rounded bg-white/40" />
                    </div>
                  </div>
                ),
              },
              {
                label: 'Posters',
                bg: 'bg-[#F4EAE1]',
                art: (
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-20 rounded bg-[#C8F2E5] shadow-sm p-1.5 flex flex-col justify-between">
                      <div className="w-4 h-4 rounded-full bg-[#F5B74B] self-end" />
                      <div className="h-5 rounded bg-[#0E3B36]" />
                    </div>
                    <div className="w-11 h-16 rounded bg-[#E5533D] shadow-sm p-1.5 flex flex-col justify-end">
                      <div className="h-1.5 w-full rounded bg-white/80" />
                    </div>
                  </div>
                ),
              },
              {
                label: 'Photos',
                bg: 'bg-[#D6E8DF]',
                art: (
                  <div className="w-24 h-20 rounded-md bg-white p-1.5 shadow-md rotate-3 flex flex-col">
                    <div className="flex-1 rounded bg-gradient-to-br from-[#7FE0C2] via-[#32B68E] to-[#0E3B36] flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-[#F5B74B]" />
                    </div>
                    <div className="h-2" />
                  </div>
                ),
              },
              {
                label: 'ID & Forms',
                bg: 'bg-[#CFE3DC]',
                art: (
                  <div className="w-24 h-16 rounded-md bg-[#0E3B36] p-2.5 shadow-md flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-[#7FE0C2]">ID CARD</span>
                      <div className="w-3 h-3 rounded-full bg-[#F5B74B]" />
                    </div>
                    <div className="h-1.5 w-12 rounded bg-white/70" />
                  </div>
                ),
              },
            ].map((item) => (
              <div key={item.label} className="group">
                <div
                  className={`aspect-square rounded-[20px] ${item.bg} flex items-center justify-center p-4 transition-transform duration-200 group-hover:-translate-y-1`}
                >
                  {item.art}
                </div>
                <div className="mt-3 text-[15px] font-semibold text-[#0E3B36]">{item.label}</div>
              </div>
            ))}
            </div>
          </Reveal>
        </section>

        {/* Interactive Print Preview Playground (Bleedfy Style) */}
        <section className="max-w-[1400px] mx-auto px-3 sm:px-5 pb-16">
          <Reveal>
            <div className="bg-[#D5F7EA] rounded-[28px] px-6 py-12 sm:px-12 sm:py-16">
            <div className="max-w-2xl mb-10">
              <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em] text-[#0E3B36]">
                No more wrong print settings.
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#0E3B36]/80">
                Customers preview every option before they submit, so your shop prints it right the first time.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Live Paper Preview */}
              <div className="lg:col-span-7 flex items-center justify-center min-h-[300px]">
                <div className="relative">
                  {isDuplex && (
                    <div
                      className={`absolute inset-0 translate-x-4 translate-y-3 rounded-lg bg-[#0E3B36]/15 border border-[#0E3B36]/20 transition-all duration-300 ${
                        isLandscape ? 'w-[380px] sm:w-[490px] h-[270px] sm:h-[310px]' : 'w-[280px] sm:w-[340px] h-[350px] sm:h-[390px]'
                      }`}
                    />
                  )}
                  <div
                    className={`relative rounded-lg bg-white border-2 border-[#0E3B36] shadow-md p-4 transition-all duration-300 flex ${
                      isLandscape ? 'w-[380px] sm:w-[490px] h-[270px] sm:h-[310px]' : 'w-[280px] sm:w-[340px] h-[350px] sm:h-[390px]'
                    } ${isBw ? 'grayscale' : ''} ${isTwoUp ? 'gap-3' : ''}`}
                  >
                    {(isTwoUp ? [1, 2] : [1]).map((pageNum) => (
                      <div
                        key={pageNum}
                        className="flex-1 rounded-md border border-dashed border-[#0E3B36]/35 overflow-hidden flex flex-col justify-between bg-[#E9F9F2]"
                      >
                        {/* Colorful Poster Header */}
                        <div className="bg-[#0E3B36] px-3 py-2 flex items-center justify-between text-white">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7FE0C2]">
                            {pageNum === 1 ? 'PrintEaze Flyer' : 'Back Side'}
                          </span>
                          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#F5B74B] text-[#0E3B36]">
                            A4
                          </span>
                        </div>

                        {/* Illustrated Artwork Body */}
                        <div className="relative flex-1 flex flex-col items-center justify-center p-2 overflow-hidden">
                          <img
                            src="/preview-portrait.jpg"
                            alt="Print preview portrait"
                            className="w-full h-full object-cover rounded"
                          />
                        </div>

                        {/* Bottom Mint Wave + Meta */}
                        <div className="bg-[#7FE0C2] px-3 py-1.5 flex items-center justify-between text-[10px] font-semibold text-[#0E3B36]">
                          <span>Page {pageNum}</span>
                          <span>{isBw ? 'B&W' : 'Color'} • {isLandscape ? 'Land' : 'Port'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interactive Toggle Card */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-[24px] p-6 sm:p-8 shadow-sm border border-[#0E3B36]/10">
                  <h3 className="text-2xl font-semibold text-[#0E3B36]">Try this print sheet.</h3>
                  <p className="text-sm text-[#0E3B36]/70 mt-1 mb-5">
                    Flip a switch and watch the preview update live.
                  </p>

                  <div className="space-y-3">
                    {[
                      { label: 'Black & White mode', active: isBw, toggle: () => setIsBw((v) => !v) },
                      { label: 'Landscape orientation', active: isLandscape, toggle: () => setIsLandscape((v) => !v) },
                      { label: '2 pages per sheet', active: isTwoUp, toggle: () => setIsTwoUp((v) => !v) },
                      { label: 'Double-sided (Duplex)', active: isDuplex, toggle: () => setIsDuplex((v) => !v) },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.toggle}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#F4FBF8] hover:bg-[#E6F7F0] transition-colors text-left"
                      >
                        <span className="text-sm font-semibold text-[#0E3B36]">{opt.label}</span>
                        <span
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                            opt.active ? 'bg-[#0E3B36] justify-end' : 'bg-[#0E3B36]/25 justify-start'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#0E3B36]/10 flex items-center justify-between text-xs font-semibold text-[#0E3B36]">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#32B68E]" />
                      Ready to print
                    </span>
                    <span className="text-[#0E3B36]/65">
                      {isBw ? 'B&W' : 'Color'} • {isTwoUp ? '2/sheet' : '1/sheet'} • {isDuplex ? 'Duplex' : 'Single'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </Reveal>
        </section>

        {/* How It Works */}
        <section id="workflow" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <Reveal>
            <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold leading-tight tracking-[-0.02em]">
              From scan to printed sheet.
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#0E3B36]/75">
              Three simple steps for customers. One click for shop owners.
            </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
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
          </Reveal>
        </section>

        {/* Before vs After — Exact Bleedfy "Sound familiar?" Style */}
        <section id="compare" className="max-w-[1400px] mx-auto px-3 sm:px-5 py-16">
          <Reveal>
            <div className="px-2 sm:px-4 mb-10">
            <h2 className="text-3xl sm:text-4xl lg:text-[52px] font-semibold tracking-[-0.02em] text-[#0E3B36]">
              Sound familiar?
            </h2>
            <p className="mt-2 text-base sm:text-lg text-[#0E3B36]/75">
              One wrong print request, and the counter line slows down while you ask again.
            </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Warm Grey Staggered Chat Card */}
            <div className="rounded-[24px] bg-[#ECEAE2] p-7 sm:p-10">
              <h3 className="text-2xl sm:text-[26px] font-semibold text-[#0E3B36] mb-6">
                By WhatsApp, it takes forever.
              </h3>
              <div className="space-y-4">
                <div className="bg-white rounded-2xl px-5 py-4 shadow-sm max-w-[88%]">
                  <div className="text-xs font-semibold text-[#0E3B36]/60 mb-1">Customer, 10:15 AM</div>
                  <div className="text-[15px] text-[#0E3B36]">Here&apos;s my PDF. Please print it fast!</div>
                </div>
                <div className="bg-white rounded-2xl px-5 py-4 shadow-sm max-w-[88%] ml-auto">
                  <div className="text-xs font-semibold text-[#0E3B36]/60 mb-1">You, 10:17 AM</div>
                  <div className="text-[15px] text-[#0E3B36]">Color or Black &amp; White? How many copies?</div>
                </div>
                <div className="bg-white rounded-2xl px-5 py-4 shadow-sm max-w-[88%] ml-auto">
                  <div className="text-xs font-semibold text-[#0E3B36]/60 mb-1">You, 10:19 AM</div>
                  <div className="text-[15px] text-[#0E3B36]">Single-sided or double-sided? Which pages?</div>
                </div>
                <div className="bg-white rounded-2xl px-5 py-4 shadow-sm max-w-[88%]">
                  <div className="text-xs font-semibold text-[#0E3B36]/60 mb-1">Customer, 10:22 AM</div>
                  <div className="text-[15px] text-[#0E3B36]">Wait... what is duplex?</div>
                </div>
              </div>
            </div>

            {/* Right: Mint Green White-Pill Checklist Card */}
            <div className="rounded-[24px] bg-[#7FE0C2] p-7 sm:p-10">
              <h3 className="text-2xl sm:text-[26px] font-semibold text-[#0E3B36] mb-6">
                With PrintEaze, it prints in one click.
              </h3>
              <div className="space-y-4">
                {[
                  'Your customer scans the QR code right at the counter.',
                  'They upload their PDF/image and pick color, copies, and sides.',
                  'Settings are validated and shown in a clean preview before submit.',
                  'The job lands on your board ready to print automatically.',
                ].map((line) => (
                  <div
                    key={line}
                    className="bg-white rounded-2xl px-5 py-4 shadow-sm flex items-center gap-3.5 text-[15px] text-[#0E3B36]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#1F9D78] shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
            </div>
          </Reveal>
        </section>

        {/* Dark Job Board Section (#0E3B36) — Creative Bleedfy Kanban Style */}
        <section id="board" className="bg-[#0E3B36] text-white py-20 mt-6 overflow-hidden">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
            <Reveal>
              <div className="max-w-2xl mb-10 px-1">
              <h2 className="text-3xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-[-0.025em]">
                Every print job,<br />on one board.
              </h2>
              <p className="mt-4 text-white/80 text-base sm:text-lg leading-relaxed max-w-lg">
                Each QR request becomes its own job, with the customer&apos;s file and settings one click away.
              </p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Column 1: Pending */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <div className="flex items-center justify-between mb-4 px-1">
                  <span className="font-semibold text-sm">Pending</span>
                  <span className="text-xs font-semibold text-[#7FE0C2]">2</span>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-16 h-20 rounded bg-[#1E1B4B] p-2 text-white flex flex-col justify-between shadow-sm">
                        <span className="text-[8px] font-bold text-[#F5B74B]">RESUME</span>
                        <div className="w-6 h-6 rounded-full bg-[#F472B6] self-end" />
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Resume PDF</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-84A21C</span>
                      <span>× 2</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-16 h-16 rounded-full bg-[#7FE0C2] flex items-center justify-center text-[11px] font-bold text-[#0E3B36]">
                        hello
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Color Sticker</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-19F0B3</span>
                      <span>× 10</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2: Queued */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <div className="flex items-center justify-between mb-4 px-1">
                  <span className="font-semibold text-sm">Queued</span>
                  <span className="text-xs font-semibold text-[#7FE0C2]">2</span>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-24 h-16 rounded bg-[#0E3B36] p-2 text-white relative overflow-hidden shadow-sm">
                        <span className="text-[9px] font-bold leading-tight block">Open<br />House</span>
                        <div className="w-10 h-10 rounded-full border-4 border-[#7FE0C2] absolute -right-2 -bottom-3" />
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Event Flyer</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-513685</span>
                      <span>× 50</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-16 h-22 rounded bg-[#C8F2E5] p-2 flex flex-col justify-between shadow-sm h-20">
                        <div className="w-5 h-5 rounded-full bg-[#F5B74B] self-end" />
                        <div className="h-4 rounded bg-[#0E3B36]" />
                      </div>
                    </div>
                    <div className="font-semibold text-sm">A4 Poster</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-3029AA</span>
                      <span>× 5</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 3: Printing (with tilted floating card!) */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <div className="flex items-center justify-between mb-4 px-1">
                  <span className="font-semibold text-sm">Printing</span>
                  <span className="text-xs font-semibold text-[#7FE0C2]">2</span>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-2xl -rotate-3 scale-105 relative z-10 border border-[#7FE0C2]/40">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-16 h-20 rounded bg-[#7FE0C2] p-2 relative overflow-hidden shadow-sm">
                        <span className="text-[8px] font-bold text-[#0E3B36]">NOTES</span>
                        <div className="w-10 h-10 rounded-full border-4 border-[#0E3B36] absolute -right-3 -bottom-3" />
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Class Booklet</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-9EB4D3</span>
                      <span>× 20</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-14 h-20 rounded bg-[#F5B74B] p-1.5 flex flex-col items-center justify-between shadow-sm">
                        <span className="text-[7px] font-bold text-[#0E3B36]">MENU</span>
                        <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center">
                          <Printer className="w-3.5 h-3.5 text-[#0E3B36]" />
                        </div>
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Cafe Menu</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-7741DD</span>
                      <span>× 15</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 4: Completed */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <div className="flex items-center justify-between mb-4 px-1">
                  <span className="font-semibold text-sm">Completed</span>
                  <span className="text-xs font-semibold text-[#7FE0C2]">2</span>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-24 h-14 rounded bg-[#0E3B36] flex items-center justify-center shadow-sm">
                        <QrCode className="w-7 h-7 text-[#7FE0C2]" />
                      </div>
                    </div>
                    <div className="font-semibold text-sm">Business Cards</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-2C4C06</span>
                      <span>× 250</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white text-[#0E3B36] p-3 shadow-sm">
                    <div className="h-28 rounded-lg bg-[#E4F0EC] flex items-center justify-center mb-3">
                      <div className="w-12 h-20 rounded bg-[#C8F2E5] flex flex-col items-center justify-center gap-1 shadow-sm">
                        <CheckCircle2 className="w-5 h-5 text-[#0E3B36]" />
                        <span className="text-[7px] font-bold text-[#0E3B36]">DONE</span>
                      </div>
                    </div>
                    <div className="font-semibold text-sm">ID Labels</div>
                    <div className="flex items-center justify-between text-xs text-[#0E3B36]/60 mt-0.5 font-mono">
                      <span>PE-6102EF</span>
                      <span>× 4</span>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.02em] mb-10">
              Run the whole shop from one app.
            </h2>
          </Reveal>
          <Reveal delay={100}>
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
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-center mb-8">
              Good to know.
            </h2>
          </Reveal>
          <Reveal delay={80}>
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
          </Reveal>
        </section>

        {/* Final CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <Reveal>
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
            </div>
            </div>
          </Reveal>
        </section>
        {/* Contact Section */}
        <section id="contact" className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-20">
          <Reveal>
            <div className="rounded-[28px] bg-[#F4FBF8] border border-[#0E3B36]/15 px-6 py-12 sm:px-12 sm:py-14">
              <div className="max-w-xl mx-auto text-center mb-8">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0E3B36]">
                  Contact us.
                </h2>
                <p className="mt-3 text-[#0E3B36]/75 text-base leading-relaxed">
                  Want to set up PrintEaze for your print shop? Reach out and we&apos;ll help you get started in minutes.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <a
                  href="https://wa.me/917990633005?text=I%20want%20to%20try%20PrintEaze"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white rounded-2xl border border-[#0E3B36]/15 p-6 hover:border-[#0E3B36] hover:shadow-sm transition-all"
                >
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#0E3B36]/60">WhatsApp / Call</div>
                  <div className="text-base font-semibold text-[#0E3B36] mt-1.5">+91 79906 33005</div>
                </a>
                <a
                  href="mailto:pragneshc517@gmail.com"
                  className="bg-white rounded-2xl border border-[#0E3B36]/15 p-6 hover:border-[#0E3B36] hover:shadow-sm transition-all"
                >
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#0E3B36]/60">Email</div>
                  <div className="text-base font-semibold text-[#0E3B36] mt-1.5">pragneshc517@gmail.com</div>
                </a>
                <div className="bg-white rounded-2xl border border-[#0E3B36]/15 p-6">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#0E3B36]/60">Support</div>
                  <div className="text-base font-semibold text-[#0E3B36] mt-1.5">Mon – Sat, 9 AM – 7 PM</div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer — Giant Bleedfy-Style Wordmark */}
      <footer className="bg-[#0E3B36] text-white pt-16 pb-10 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-white/80 pb-8 border-b border-white/15">
            <a href="#workflow" className="hover:text-white transition-colors">How it works</a>
            <a href="#compare" className="hover:text-white transition-colors">Before &amp; After</a>
            <a href="#board" className="hover:text-white transition-colors">Job board</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#faq" className="hover:text-white transition-colors">Questions</a>
            <Link to="/shop/login" className="hover:text-white transition-colors">Shop Login</Link>
          </div>

          <div className="py-10 sm:py-14 flex justify-center select-none">
            <img
              src="/logo-wordmark-dark.png"
              alt="printeaze"
              className="w-full max-w-4xl h-auto object-contain"
            />
          </div>

          <p className="text-xs sm:text-sm text-white/75 text-center">
            &copy; {new Date().getFullYear()} PrintEaze. QR-Based Smart Printing Automation.
          </p>
        </div>
      </footer>
    </div>
  );
}
