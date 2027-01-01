import React from 'react';
import { Printer, Monitor } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { shopNavItems } from './shopNav';

export function ShopPrintersPage() {
  return (
    <DashboardLayout title="Printers & Agent" subtitle="Shop Owner" navItems={shopNavItems}>
      <div className="space-y-4">
        <Card className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-dark text-sm">Windows Print Agent</h2>
              <p className="text-xs text-slate-500">
                Install and run the PrintEaze Windows Print Agent on your shop PC to enable auto-printing.
              </p>
            </div>
          </div>
          <Badge variant="warning">Offline</Badge>
        </Card>

        <Card className="p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#D5F7EA] text-[#0E3B36] flex items-center justify-center mx-auto mb-3">
            <Printer className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-dark">No printers connected</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Once the PrintEaze Electron Print Agent is running on your shop PC, discovered Windows printers will appear here automatically.
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
}
