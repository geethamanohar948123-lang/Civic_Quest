'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setSession } from '@/services/authService';
import { Building2, ArrowRight, ShieldCheck, Award } from 'lucide-react';
import Link from 'next/link';

export default function MunicipalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('municipal@inovexa.org');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const session = {
        token: 'municipal-jwt-token-' + Date.now(),
        role: 'MUNICIPAL' as const,
        email,
        displayName: 'Indiranagar Central (Ward 101)',
        trustScore: 84.50,
      };
      setSession(session);
      router.push('/municipal/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-3xl space-y-6 border-amber-500/20 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-white">Municipal Authority Sign-In</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Exclusively filtered to NGO-verified incidents &bull; Solved-photo uploads &bull; Dual Higher-Up escalations
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Ward Authority Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 py-3.5 text-sm font-semibold text-white transition shadow-lg shadow-amber-600/30 disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating Authority...' : 'Sign In to Municipal Portal'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-white/[0.08] text-center text-xs text-slate-400 space-y-2">
          <p className="flex items-center justify-center space-x-1.5 text-amber-400">
            <Award className="h-4 w-4" />
            <span>Strict Verification Guarantee: Zero Unverified Spam</span>
          </p>
          <div className="flex justify-center space-x-4 pt-1 text-xs">
            <Link href="/login/user" className="text-emerald-400 hover:underline">Citizen Portal &rarr;</Link>
            <Link href="/login/ngo" className="text-sky-400 hover:underline">NGO Portal &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
