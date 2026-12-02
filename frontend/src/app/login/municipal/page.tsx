'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FIXED_MUNICIPAL_ACCOUNTS, loginMunicipal } from '@/services/authService';
import { Building2, ArrowRight, Award, KeyRound, Lock } from 'lucide-react';
import Link from 'next/link';

export default function MunicipalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      loginMunicipal(email, password);
      router.push('/municipal/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl space-y-6 border-amber-500/20 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Municipal Authority Sign-In</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Restricted access &bull; Pre-approved Ward Authority credentials only
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ward Authority Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="municipal@inovexa.org"
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.08] bg-white dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.08] bg-white dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 focus:outline-none"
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

        {/* Fixed Municipal Credentials Reference Box */}
        <div className="p-4 rounded-2xl bg-amber-500/[0.08] border border-amber-500/25 space-y-2.5">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
            <KeyRound className="h-3.5 w-3.5" />
            <span>Fixed Authorized Municipal Credentials</span>
          </div>
          <div className="space-y-2">
            {FIXED_MUNICIPAL_ACCOUNTS.map((acc) => (
              <div
                key={acc.email}
                className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 dark:text-slate-200 truncate">{acc.displayName}</div>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate">
                    {acc.email} / {acc.password}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.password);
                    setError('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-[11px] shrink-0 transition"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <p className="flex items-center justify-center space-x-1.5 text-amber-600 dark:text-amber-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Fixed institutional accounts only &bull; Zero self-signup</span>
          </p>
          <div className="flex justify-center space-x-4 pt-1 text-xs">
            <Link href="/login/user" className="text-emerald-600 dark:text-emerald-400 hover:underline">
              Citizen Portal &rarr;
            </Link>
            <Link href="/login/ngo" className="text-sky-600 dark:text-sky-400 hover:underline">
              NGO Portal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
