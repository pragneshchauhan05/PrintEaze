import React from 'react';
import { Monitor } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { adminNavItems } from './adminNav';

export function AdminAgentsPage() {
  return (
    <DashboardLayout title="Print Agents" subtitle="Super Admin" navItems={adminNavItems}>
      <Card className="p-10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Monitor className="w-6 h-6" />
        </div>
        <h3 className="font-semibold text-dark">No Print Agents connected</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          Online/offline heartbeats from shop Windows Print Agents will be monitored here starting in Phase 10.
        </p>
      </Card>
    </DashboardLayout>
  );
}
