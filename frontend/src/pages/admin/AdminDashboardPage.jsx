import React from 'react';
import { Store, CheckCircle2, FileText, Activity, Plus } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { adminNavItems } from './adminNav';

const PLATFORM_STATS = [
  { label: 'Total Shops', value: 0, icon: Store, color: 'text-primary bg-primary-light' },
  { label: 'Active Shops', value: 0, icon: CheckCircle2, color: 'text-success bg-green-50' },
  { label: 'Total Print Jobs', value: 0, icon: FileText, color: 'text-blue-700 bg-blue-50' },
  { label: 'Online Agents', value: 0, icon: Activity, color: 'text-amber-700 bg-amber-50' },
];

export function AdminDashboardPage() {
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
            <p className="text-xs text-slate-500 mt-0.5">
              Create, update, activate, or deactivate shops (connects to Supabase in Phase 5).
            </p>
          </div>
          <Button size="sm" disabled>
            <Plus className="w-4 h-4" />
            Add Shop
          </Button>
        </div>

        <div className="p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Store className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-dark">No shops registered yet</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Once the database migrations are applied in Phase 5, registered shops and their owners will be managed here.
          </p>
        </div>
      </Card>
    </DashboardLayout>
  );
}
