import React, { useEffect, useState } from 'react';
import { Inbox, Clock, Printer, CheckCircle2, XCircle, RefreshCw, Eye, Ban } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { shopNavItems } from './shopNav';
import { supabase } from '../../services/supabaseClient';

const STATUS_BADGE = {
  PENDING: { variant: 'warning', label: 'Pending' },
  QUEUED: { variant: 'primary', label: 'Queued' },
  SUBMITTED_TO_OS: { variant: 'primary', label: 'Submitted' },
  PRINTING: { variant: 'primary', label: 'Printing' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  FAILED: { variant: 'danger', label: 'Failed' },
  CANCELLED: { variant: 'neutral', label: 'Cancelled' },
};

export function ShopDashboardPage() {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
  const [jobs, setJobs] = useState([]);
  const [shopName, setShopName] = useState('Shop Owner');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const [filter, setFilter] = useState('TOTAL');

  const handleJobAction = async (jobId, action) => {
    setActionId(jobId);
    setError('');
    try {
      const { data: sessionData } = (await supabase?.auth.getSession()) || {};
      const token = sessionData?.session?.access_token;
      if (!token) {
        throw new Error('Please sign in at /shop/login to approve or cancel jobs.');
      }
      const res = await fetch(`${apiBase}/jobs/${jobId}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Could not ${action} job`);
      await fetchJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleViewDocument = async (jobId) => {
    setActionId(jobId);
    setError('');
    try {
      const res = await fetch(`${apiBase}/jobs/${jobId}/view`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not open document');
      const link = document.createElement('a');
      link.href = data.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const [shopCode, setShopCode] = useState('');

  const fetchJobs = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const { data: sessionData } = (await supabase?.auth.getSession()) || {};
      const token = sessionData?.session?.access_token;
      if (!token) {
        throw new Error('Please sign in at /shop/login to view your shop queue.');
      }
      const res = await fetch(`${apiBase}/jobs/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load jobs');
      setJobs(data.jobs || []);
      if (data.shop?.name) setShopName(data.shop.name);
      if (data.shop?.shop_code) setShopCode(data.shop.shop_code);
    } catch (err) {
      if (!silent) setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    const timer = setInterval(() => fetchJobs(true), 3000);
    return () => clearInterval(timer);
  }, []);

  const counts = {
    total: jobs.length,
    pending: jobs.filter((j) => j.status === 'PENDING').length,
    printing: jobs.filter((j) => ['QUEUED', 'SUBMITTED_TO_OS', 'PRINTING'].includes(j.status)).length,
    completed: jobs.filter((j) => j.status === 'COMPLETED').length,
    failed: jobs.filter((j) => j.status === 'FAILED').length,
  };

  const STATS = [
    { key: 'TOTAL', label: 'Total Jobs', value: counts.total, icon: Inbox, color: 'text-[#0E3B36] bg-[#7FE0C2]/50' },
    { key: 'PENDING', label: 'Pending', value: counts.pending, icon: Clock, color: 'text-amber-800 bg-amber-100' },
    { key: 'PRINTING', label: 'Printing', value: counts.printing, icon: Printer, color: 'text-[#0E3B36] bg-[#D5F7EA]' },
    { key: 'COMPLETED', label: 'Completed', value: counts.completed, icon: CheckCircle2, color: 'text-white bg-[#0E3B36]' },
    { key: 'FAILED', label: 'Failed', value: counts.failed, icon: XCircle, color: 'text-red-700 bg-red-50' },
  ];

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'TOTAL') return true;
    if (filter === 'PENDING') return job.status === 'PENDING';
    if (filter === 'PRINTING') return ['QUEUED', 'SUBMITTED_TO_OS', 'PRINTING'].includes(job.status);
    if (filter === 'COMPLETED') return job.status === 'COMPLETED';
    if (filter === 'FAILED') return job.status === 'FAILED';
    return true;
  });

  return (
    <DashboardLayout title="Print Requests" subtitle={shopName} navItems={shopNavItems}>
      {/* Clickable Filter Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          const active = filter === stat.key;
          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => setFilter(stat.key)}
              className="text-left focus:outline-none"
            >
              <Card
                className={`p-4 transition-all duration-200 cursor-pointer border ${
                  active
                    ? 'ring-2 ring-[#0E3B36] border-[#0E3B36] bg-[#D5F7EA]/40 shadow-sm'
                    : 'border-[#0E3B36]/15 hover:-translate-y-0.5 hover:shadow-md hover:border-[#0E3B36]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-dark">{stat.value}</div>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Jobs Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-dark">Incoming Print Queue</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live jobs from Supabase{shopCode ? ` (${shopCode})` : ''}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={fetchJobs} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="m-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {!loading && filteredJobs.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-dark">No print requests yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              When customers scan your shop QR code and submit a document, it will show up here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E3B36] text-xs text-white uppercase">
                <tr>
                  <th className="px-5 py-3">Job ID</th>
                  <th className="px-5 py-3">Document</th>
                  <th className="px-5 py-3">Settings</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((job) => {
                  const file = job.print_files;
                  const s = job.print_settings;
                  const badge = STATUS_BADGE[job.status] || { variant: 'neutral', label: job.status };
                  return (
                    <tr key={job.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono font-semibold text-dark">{job.job_code}</td>
                      <td className="px-5 py-3.5 text-dark max-w-[220px] truncate">
                        {file?.original_name || 'Document'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {s
                          ? `${s.color_mode} • ${s.paper_size} • ${s.copies}x • ${s.print_sides} • ${s.pages_per_sheet}/sheet`
                          : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {new Date(job.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={actionId === job.id}
                            onClick={() => handleViewDocument(job.id)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </Button>
                          {job.status === 'PENDING' && (
                            <Button
                              size="sm"
                              disabled={actionId === job.id}
                              onClick={() => handleJobAction(job.id, 'print')}
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Print
                            </Button>
                          )}
                          {['PENDING', 'QUEUED'].includes(job.status) && (
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={actionId === job.id}
                              onClick={() => handleJobAction(job.id, 'cancel')}
                            >
                              <Ban className="w-3.5 h-3.5" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}
