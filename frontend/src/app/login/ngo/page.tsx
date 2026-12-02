'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FIXED_NGO_ACCOUNTS, loginNgo } from '@/services/authService';
import { Users, ArrowRight, Radio, Lock, KeyRound } from 'lucide-react';
import Link from 'next/link';

export default function NgoLoginPage() {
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
      loginNgo(email, password);
      router.push('/ngo/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl space-y-6 border-sky-500/20 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-sky-500/10 text-sky-500 flex items-center justify-center mx-auto border border-sky-500/20">
            <Users className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Field NGO Portal Sign-In</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Restricted access &bull; Pre-approved Field NGO credentials only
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
              Registered NGO Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="ngo@inovexa.org"
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.08] bg-white dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-sky-500 focus:outline-none"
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
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.08] bg-white dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-sky-600 hover:bg-sky-500 py-3.5 text-sm font-semibold text-white transition shadow-lg shadow-sky-600/30 disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In as Field NGO'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Fixed NGO Credentials Reference Box */}
        <div className="p-4 rounded-2xl bg-sky-500/[0.08] border border-sky-500/25 space-y-2.5">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-sky-600 dark:text-sky-400">
            <KeyRound className="h-3.5 w-3.5" />
            <span>Fixed Authorized NGO Credentials</span>
          </div>
          <div className="space-y-2">
            {FIXED_NGO_ACCOUNTS.map((acc) => (
              <div
                key={acc.email}
                className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    {acc.displayName} ({acc.anonymousReference})
                  </div>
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
                  className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px] shrink-0 transition"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <p className="flex items-center justify-center space-x-1.5 text-sky-600 dark:text-sky-400">
            <Lock className="h-3.5 w-3.5" />
            <span>No self-registration: NGOs are pre-verified by Ward Admin</span>
          </p>
          <div className="flex justify-center space-x-4 pt-1 text-xs">
            <Link href="/login/user" className="text-emerald-600 dark:text-emerald-400 hover:underline">
              Citizen Portal &rarr;
            </Link>
            <Link href="/login/municipal" className="text-amber-600 dark:text-amber-400 hover:underline">
              Municipal Portal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
