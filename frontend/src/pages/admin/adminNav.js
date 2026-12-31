import { Store, Activity, ShieldCheck } from 'lucide-react';

export const adminNavItems = [
  { to: '/admin/dashboard', label: 'Shops & Overview', icon: Store },
  { to: '/admin/agents', label: 'Print Agents', icon: Activity },
];

export const adminIcon = ShieldCheck;
