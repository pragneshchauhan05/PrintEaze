import React, { useEffect, useState } from 'react';
import { Store, CheckCircle2, FileText, Activity, Plus, X, Power, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { adminNavItems } from './adminNav';
import { supabase } from '../../services/supabaseClient';

const EMPTY_FORM = {
  shopCode: '',
  shopName: '',
  address: '',
  ownerName: '',
  ownerEmail: '',
  ownerPassword: '',
};

export function AdminDashboardPage() {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
  const [stats, setStats] = useState({ totalShops: 0, activeShops: 0, totalJobs: 0, onlineAgents: 0 });
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const getToken = async () => {
    const { data } = (await supabase?.auth.getSession()) || {};
    return data?.session?.access_token || '';
  };

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getToken();
      if (!token) throw new Error('Please sign in at /admin/login.');
      const res = await fetch(`${apiBase}/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load overview');
      setStats(data.stats);
      setShops(data.shops || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleAddShop = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const token = await getToken();
      const res = await fetch(`${apiBase}/admin/shops`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create shop');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await loadOverview();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (shopId) => {
    try {
      const token = await getToken();
      const res = await fetch(`${apiBase}/admin/shops/${shopId}/toggle`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update shop');
      await loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const PLATFORM_STATS = [
    { label: 'Total Shops', value: stats.totalShops, icon: Store, color: 'text-primary bg-primary-light' },
    { label: 'Active Shops', value: stats.activeShops, icon: CheckCircle2, color: 'text-success bg-green-50' },
    { label: 'Total Print Jobs', value: stats.totalJobs, icon: FileText, color: 'text-blue-700 bg-blue-50' },
    { label: 'Online Agents', value: stats.onlineAgents, icon: Activity, color: 'text-amber-700 bg-amber-50' },
  ];

  return (
    <DashboardLayout title="Platform Overview" subtitle="Super Admin" navItems={adminNavItems}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {PLATFORM_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-dark">{stat.value}</div>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-dark">Registered Shops</h2>
            <p className="text-xs text-slate-500 mt-0.5">Create, activate, or deactivate shops.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={loadOverview} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Shop
            </Button>
          </div>
        </div>

        {error && (
          <div className="m-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {!loading && shops.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-dark">No shops registered yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Click <strong>Add Shop</strong> above to create your first print shop and owner login.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Shop Code</th>
                  <th className="px-5 py-3">Shop Name</th>
                  <th className="px-5 py-3">Owner Email</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shops.map((shop) => (
                  <tr key={shop.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono font-semibold text-dark">{shop.shop_code}</td>
                    <td className="px-5 py-3.5 text-dark">{shop.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{shop.users?.email || '—'}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={shop.is_active ? 'success' : 'neutral'}>
                        {shop.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button variant="secondary" size="sm" onClick={() => handleToggle(shop.id)}>
                        <Power className="w-3.5 h-3.5" />
                        {shop.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Shop Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-dark/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-dark">Add New Shop</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-dark">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddShop} className="space-y-3">
              {formError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Shop Code (e.g. SHOP001)"
                  value={form.shopCode}
                  onChange={(e) => setForm({ ...form, shopCode: e.target.value.toUpperCase() })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <input
                  required
                  placeholder="Shop Name"
                  value={form.shopName}
                  onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Shop Address (optional)"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                placeholder="Owner Full Name"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Owner Email"
                value={form.ownerEmail}
                onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="password"
                minLength={6}
                placeholder="Owner Password (min 6 chars)"
                value={form.ownerPassword}
                onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="pt-2 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Creating...' : 'Create Shop'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
