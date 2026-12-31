import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, Copy, Check } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { shopNavItems } from './shopNav';
import { supabase } from '../../services/supabaseClient';

export function ShopQrPage() {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
  const [shopCode, setShopCode] = useState('001');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const loadShop = async () => {
      const { data: sessionData } = (await supabase?.auth.getSession()) || {};
      const token = sessionData?.session?.access_token;
      if (!token) return;
      const res = await fetch(`${apiBase}/jobs/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (active && res.ok && data.shop?.shop_code) {
        setShopCode(data.shop.shop_code);
      }
    };
    loadShop().catch(() => {});
    return () => {
      active = false;
    };
  }, [apiBase]);

  const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
  const qrTargetUrl = `${baseUrl}/print/${encodeURIComponent(shopCode.trim() || 'SHOP001')}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrTargetUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrTargetUrl]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `printease-qr-${shopCode || 'SHOP001'}.png`;
    link.click();
  };

  const handlePrint = () => {
    if (!qrDataUrl) return;
    const win = window.open('', '_blank', 'width=500,height=650');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head><title>PrintEase QR - ${shopCode}</title></head>
        <body style="font-family:system-ui;text-align:center;padding:40px;color:#0F172A;">
          <h1 style="margin:0 0 8px;">Scan to Print</h1>
          <p style="margin:0 0 24px;color:#64748B;">Shop ID: <strong>${shopCode}</strong></p>
          <img src="${qrDataUrl}" alt="QR Code" style="width:280px;height:280px;" />
          <p style="margin:24px 0 0;font-size:12px;color:#64748B;">${qrTargetUrl}</p>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(qrTargetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <DashboardLayout title="Shop QR Code" subtitle="Shop Owner" navItems={shopNavItems}>
      <Card className="p-6 max-w-lg mx-auto text-center">
        <div className="mb-4 text-left">
          <label className="block text-xs font-medium text-slate-500 mb-1">Shop Code</label>
          <input
            type="text"
            value={shopCode}
            onChange={(e) => setShopCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="w-56 h-56 rounded-2xl border border-slate-200 bg-white flex items-center justify-center mx-auto mb-5 p-2 shadow-sm">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR Code for ${shopCode}`} className="w-full h-full object-contain" />
          ) : (
            <span className="text-xs text-slate-400">Generating QR...</span>
          )}
        </div>

        <h2 className="text-lg font-bold text-dark">Customer Print Link</h2>
        <div className="mt-2 flex items-center gap-2 bg-primary-light px-3 py-2 rounded-lg">
          <p className="text-xs font-mono text-primary truncate flex-1 text-left">{qrTargetUrl}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="text-primary hover:text-primary-hover shrink-0"
            aria-label="Copy link"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={handleDownload} disabled={!qrDataUrl}>
            <Download className="w-4 h-4" />
            Download QR
          </Button>
          <Button variant="secondary" onClick={handlePrint} disabled={!qrDataUrl}>
            <Printer className="w-4 h-4" />
            Print Poster
          </Button>
        </div>
      </Card>
    </DashboardLayout>
  );
}
