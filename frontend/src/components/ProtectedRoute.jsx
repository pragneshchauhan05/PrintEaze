import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';

export function ProtectedRoute({ allowedRole, loginPath, children }) {
  const [status, setStatus] = useState('loading'); // loading | allowed | denied

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        if (!supabase) {
          if (active) setStatus('denied');
          return;
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData?.session?.user;
        if (!user) {
          if (active) setStatus('denied');
          return;
        }
        const { data: profile, error } = await supabase
          .from('users')
          .select('role, is_active')
          .eq('id', user.id)
          .single();

        if (error || !profile || !profile.is_active || profile.role !== allowedRole) {
          if (active) setStatus('denied');
          return;
        }
        if (active) setStatus('allowed');
      } catch {
        if (active) setStatus('denied');
      }
    };
    check();
    return () => {
      active = false;
    };
  }, [allowedRole]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-dark text-sm font-medium">
        Checking session...
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to={loginPath} replace />;
  }

  return children;
}
