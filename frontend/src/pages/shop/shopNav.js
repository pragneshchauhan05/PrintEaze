import { LayoutDashboard, QrCode, Printer } from 'lucide-react';

export const shopNavItems = [
  { to: '/shop/dashboard', label: 'Print Jobs', icon: LayoutDashboard },
  { to: '/shop/qr', label: 'Shop QR Code', icon: QrCode },
  { to: '/shop/printers', label: 'Printers & Agent', icon: Printer },
];
