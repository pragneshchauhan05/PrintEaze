import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { CustomerPrintPage } from './pages/customer/CustomerPrintPage';
import { CustomerTrackPage } from './pages/customer/CustomerTrackPage';
import { ShopLoginPage } from './pages/shop/ShopLoginPage';
import { ShopDashboardPage } from './pages/shop/ShopDashboardPage';
import { ShopQrPage } from './pages/shop/ShopQrPage';
import { ShopPrintersPage } from './pages/shop/ShopPrintersPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAgentsPage } from './pages/admin/AdminAgentsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/print/:shopCode" element={<CustomerPrintPage />} />
      <Route path="/track/:token" element={<CustomerTrackPage />} />
      <Route path="/shop/login" element={<ShopLoginPage />} />
      <Route path="/shop/dashboard" element={<ShopDashboardPage />} />
      <Route path="/shop/qr" element={<ShopQrPage />} />
      <Route path="/shop/printers" element={<ShopPrintersPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      <Route path="/admin/agents" element={<AdminAgentsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
