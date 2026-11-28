'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setSession } from '@/services/authService';
import { Users, ArrowRight, ShieldCheck, Radio } from 'lucide-react';
import Link from 'next/link';

export default function NgoLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('ngo@inovexa.org');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const session = {
        token: 'ngo-jwt-token-' + Date.now(),
        role: 'NGO' as const,
        email,
        displayName: 'GreenCity Civic Foundation',
        anonymousReference: 'NGO-7A41B9',
      };
      setSession(session);
      router.push('/ngo/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-3xl space-y-6 border-sky-500/20 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <Users className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-white">Field NGO Portal Sign-In</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Geospatial nearest-routing &bull; On-site verification &bull; Direct rapid solve or Municipal handoff
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Registered NGO Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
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

        <div className="pt-4 border-t border-white/[0.08] text-center text-xs text-slate-400 space-y-2">
          <p className="flex items-center justify-center space-x-1.5 text-sky-400">
            <Radio className="h-4 w-4" />
            <span>Identity Protected &bull; Identified only as NGO-7A41B9</span>
          </p>
          <div className="flex justify-center space-x-4 pt-1 text-xs">
            <Link href="/login/user" className="text-emerald-400 hover:underline">Citizen Portal &rarr;</Link>
            <Link href="/login/municipal" className="text-amber-400 hover:underline">Municipal Portal &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
