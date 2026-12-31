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
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/print/:shopCode" element={<CustomerPrintPage />} />
      <Route path="/track/:token" element={<CustomerTrackPage />} />

      <Route path="/shop/login" element={<ShopLoginPage />} />
      <Route
        path="/shop/dashboard"
        element={
          <ProtectedRoute allowedRole="SHOP_OWNER" loginPath="/shop/login">
            <ShopDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shop/qr"
        element={
          <ProtectedRoute allowedRole="SHOP_OWNER" loginPath="/shop/login">
            <ShopQrPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shop/printers"
        element={
          <ProtectedRoute allowedRole="SHOP_OWNER" loginPath="/shop/login">
            <ShopPrintersPage />
          </ProtectedRoute>
        }
      />

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN" loginPath="/admin/login">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/agents"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN" loginPath="/admin/login">
            <AdminAgentsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
