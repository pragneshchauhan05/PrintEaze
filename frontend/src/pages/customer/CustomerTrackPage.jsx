import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Printer, FileCheck2, ArrowLeft, AlertCircle } from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';

const TIMELINE = [
  { key: 'PENDING', label: 'Request Submitted', desc: 'Your document has been received.', icon: FileCheck2 },
  { key: 'QUEUED', label: 'Approved & Queued', desc: 'Sent to the shop print queue.', icon: Clock },
  { key: 'PRINTING', label: 'Printing', desc: 'Being printed at the shop.', icon: Printer },
  { key: 'COMPLETED', label: 'Completed', desc: 'Ready for pickup at the counter.', icon: CheckCircle2 },
];

const STATUS_INDEX = {
  PENDING: 0,
  QUEUED: 1,
  SUBMITTED_TO_OS: 2,
  PRINTING: 2,
  COMPLETED: 3,
};

const BADGE_MAP = {
  PENDING: { variant: 'warning', label: 'Waiting for Approval' },
  QUEUED: { variant: 'primary', label: 'Approved & Queued' },
  SUBMITTED_TO_OS: { variant: 'primary', label: 'Printing' },
  PRINTING: { variant: 'primary', label: 'Printing' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  FAILED: { variant: 'danger', label: 'Failed' },
  CANCELLED: { variant: 'neutral', label: 'Cancelled' },
};

export function CustomerTrackPage() {
  const { token } = useParams();
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`${apiBase}/jobs/track/${encodeURIComponent(token)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Job not found');
        if (active) {
          setJob(data.job);
          setError('');
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    };

    load();
    const timer = setInterval(load, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [apiBase, token]);

  const currentIndex = job ? (STATUS_INDEX[job.status] ?? 0) : 0;
  const badge = job ? (BADGE_MAP[job.status] || { variant: 'neutral', label: job.status }) : null;

  return (
    <CustomerLayout>
      <Card className="p-5 sm:p-6">
        {error ? (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3 mb-6">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">
              {job ? 'Job Code' : 'Tracking Reference'}
            </p>
            <h1 className="text-lg font-mono font-bold text-dark break-all">
              {job ? job.job_code : token}
            </h1>
          </div>
          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
        </div>

        {/* Animated Progress Bar */}
        <div className="mb-6">
          <div className="h-2 w-full rounded-full bg-[#D5F7EA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E3B36] transition-all duration-700 ease-out"
              style={{
                width:
                  job?.status === 'COMPLETED'
                    ? '100%'
                    : `${Math.min(100, Math.max(15, currentIndex * 33 + 15))}%`,
              }}
            />
          </div>
        </div>

        <ol className="space-y-4">
          {TIMELINE.map((item, idx) => {
            const Icon = item.icon;
            const isComplete = job?.status === 'COMPLETED' || idx < currentIndex;
            const active = idx === currentIndex && !['FAILED', 'CANCELLED', 'COMPLETED'].includes(job?.status);
            return (
              <li
                key={item.key}
                className={`flex items-start gap-3 transition-all duration-500 ${
                  isComplete || active ? 'opacity-100 translate-x-0' : 'opacity-60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${
                    isComplete
                      ? 'bg-[#1F9D78] text-white border-[#1F9D78] scale-105 shadow-sm'
                      : active
                      ? 'bg-[#D5F7EA] text-[#0E3B36] border-[#0E3B36] animate-pulse'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="pt-1">
                  <p className={`text-sm font-semibold transition-colors duration-300 ${isComplete || active ? 'text-[#0E3B36]' : 'text-slate-400'}`}>
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>

        {job?.status === 'COMPLETED' ? (
          <div className="mt-6 p-6 rounded-2xl bg-[#D5F7EA] border border-[#32B68E]/40 text-center">
            <div className="w-16 h-16 rounded-full bg-[#1F9D78] text-white flex items-center justify-center mx-auto mb-3 shadow-md animate-bounce">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-xl font-bold text-[#0E3B36]">Completed!</h2>
            <p className="text-sm text-[#0E3B36]/80 mt-1 mb-5">
              Thank you for using PrintEaze!
            </p>
            <Link to={`/print/${sessionStorage.getItem('printease_last_shop') || ''}`}>
              <Button size="lg" className="w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4" />
                New Print Job
              </Button>
            </Link>
          </div>
        ) : (
          <div className="mt-6 pt-5 border-t border-slate-200 flex justify-end">
            <Link to={`/print/${sessionStorage.getItem('printease_last_shop') || ''}`}>
              <Button variant="secondary" size="sm">
                <ArrowLeft className="w-4 h-4" />
                New Print Job
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </CustomerLayout>
  );
}
