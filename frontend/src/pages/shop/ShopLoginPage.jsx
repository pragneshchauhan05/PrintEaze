import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, QrCode, Printer, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/Button';
import { supabase, isSupabaseFrontendConfigured } from '../../services/supabaseClient';

export function ShopLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      if (!supabase) return;
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      if (!user) return;
      const { data: profile } = await supabase
        .from('users')
        .select('role, is_active')
        .eq('id', user.id)
        .single();
      if (active && profile?.is_active && profile?.role === 'SHOP_OWNER') {
        navigate('/shop/dashboard', { replace: true });
      }
    };
    checkSession();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseFrontendConfigured) {
      setError('Supabase is not configured in frontend/.env');
      return;
    }

    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;

      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('role, is_active')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profile || !profile.is_active || profile.role !== 'SHOP_OWNER') {
        await supabase.auth.signOut();
        throw new Error('Access denied: Please use a Shop Owner account to sign in here.');
      }

      navigate('/shop/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#F4FBF8] flex items-center justify-center p-4 sm:p-6"
      style={{ fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}
    >
      <div className="w-full max-w-4xl bg-white rounded-[28px] border border-[#0E3B36]/15 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0E3B36] text-white p-10 flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center">
              <img src="/logo-wordmark-dark.png" alt="printeaze" className="h-9 w-auto object-contain" />
            </Link>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.02em] mt-10">
              Your print counter, automated.
            </h2>
            <p className="text-sm text-white/75 mt-3 leading-relaxed">
              Manage QR print orders and print in one click.
            </p>
          </div>

          <div className="space-y-4 mt-10 relative z-10">
            {[
              { icon: QrCode, text: 'Unique shop QR code' },
              { icon: Printer, text: 'One-click auto printing' },
              { icon: ShieldCheck, text: 'Private, secure files' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="flex items-center gap-3 text-sm text-white/90">
                  <span className="w-8 h-8 rounded-lg bg-[#7FE0C2] text-[#0E3B36] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>{item.text}</span>
                </div>
              );
            })}
          </div>

          <div className="absolute -right-14 -bottom-14 w-48 h-48 rounded-full bg-[#7FE0C2]/15" />
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3B36]/70 hover:text-[#0E3B36] mb-6 self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </Link>

          <img
            src="/logo-wordmark.png"
            alt="printeaze"
            className="h-9 w-auto object-contain self-start mb-4 lg:hidden"
          />

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0E3B36]">
            Shop Owner Login
          </h1>
          <p className="text-sm text-[#0E3B36]/70 mt-1 mb-6">
            Sign in to manage your incoming print requests.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#0E3B36] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@yourshop.com"
                className="w-full rounded-xl border border-[#0E3B36]/25 bg-[#F4FBF8] px-3.5 py-2.5 text-sm text-[#0E3B36] focus:outline-none focus:border-[#0E3B36] focus:ring-2 focus:ring-[#7FE0C2]/60 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#0E3B36] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#0E3B36]/25 bg-[#F4FBF8] px-3.5 py-2.5 text-sm text-[#0E3B36] focus:outline-none focus:border-[#0E3B36] focus:ring-2 focus:ring-[#7FE0C2]/60 transition-all"
              />
            </div>
            <Button type="submit" size="lg" className="w-full mt-2" disabled={loading}>
              <Lock className="w-4 h-4" />
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
