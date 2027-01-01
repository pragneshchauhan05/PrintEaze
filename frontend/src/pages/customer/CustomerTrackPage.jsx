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
    const timer = setInterval(load, 5000);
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

        <ol className="space-y-4">
          {TIMELINE.map((item, idx) => {
            const Icon = item.icon;
            const done = idx < currentIndex;
            const active = idx === currentIndex && !['FAILED', 'CANCELLED'].includes(job?.status);
            return (
              <li key={item.key} className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                    done
                      ? 'bg-success text-white border-success'
                      : active
                      ? 'bg-primary-light text-primary border-primary'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${done || active ? 'text-dark' : 'text-slate-400'}`}>
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 pt-5 border-t border-slate-200 flex justify-between items-center">
          <p className="text-xs text-slate-400">Auto-refreshes every 5 seconds.</p>
          <Link to={`/print/${sessionStorage.getItem('printease_last_shop') || ''}`}>
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-4 h-4" />
              New Print Job
            </Button>
          </Link>
        </div>
      </Card>
    </CustomerLayout>
  );
}
