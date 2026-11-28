'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { getSession, clearSession } from '@/services/authService';
import { UserSession } from '@/types/user';
import { 
  ShieldCheck, 
  Building2, 
  Users, 
  User, 
  LogOut, 
  Radio, 
  Menu, 
  X,
  ChevronRight
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSessionState] = useState<UserSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setSessionState(getSession());
    setMobileMenuOpen(false); // Close mobile drawer on route change
  }, [pathname]);

  const handleLogout = () => {
    clearSession();
    setSessionState(null);
    setMobileMenuOpen(false);
    router.push('/');
  };

  const getRoleBadge = () => {
    if (!session) return null;
    switch (session.role) {
      case 'USER':
        return {
          label: 'Citizen Mode',
          sub: 'Identity Shielded',
          border: 'border-emerald-500/30',
          bg: 'bg-emerald-500/10',
          text: 'text-emerald-400',
          icon: ShieldCheck,
        };
      case 'NGO':
        return {
          label: 'Field NGO',
          sub: session.anonymousReference || 'NGO-7A41B9',
          border: 'border-sky-500/30',
          bg: 'bg-sky-500/10',
          text: 'text-sky-400',
          icon: Radio,
        };
      case 'MUNICIPAL':
        return {
          label: 'Municipal Authority',
          sub: 'Ward 101 Command',
          border: 'border-amber-500/30',
          bg: 'bg-amber-500/10',
          text: 'text-amber-400',
          icon: Building2,
        };
    }
  };

  const badge = getRoleBadge();

  return (
    <nav className="border-b border-white/[0.08] bg-[#060B16]/90 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Tag */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 flex items-center justify-center font-black text-white text-base shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition shrink-0">
                CQ
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight text-white flex items-center space-x-1.5 leading-none">
                  <span>CivicQuest</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider mt-1">
                  INOVEXA PLATFORM
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Items */}
          <div className="hidden md:flex items-center space-x-3">
            {session ? (
              <div className="flex items-center space-x-3">
                {badge && (
                  <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border ${badge.border} ${badge.bg}`}>
                    <badge.icon className={`h-4 w-4 ${badge.text}`} />
                    <div className="flex flex-col text-left">
                      <span className={`text-[11px] font-bold leading-none ${badge.text}`}>
                        {badge.label}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 leading-tight mt-0.5">
                        {badge.sub}
                      </span>
                    </div>
                  </div>
                )}

                {session.trustScore !== undefined && (
                  <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <span className="text-[10px] font-mono uppercase text-slate-400">Trust:</span>
                    <span className="text-xs font-mono font-bold">{session.trustScore.toFixed(1)}/100</span>
                  </div>
                )}

                <span className="text-xs font-medium text-slate-300 max-w-[140px] truncate">
                  {session.displayName}
                </span>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-rose-950/60 hover:border-rose-800 hover:text-rose-400 text-slate-400 transition"
                  title="Sign out of portal"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login/user"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition flex items-center space-x-1.5"
                >
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Citizen</span>
                </Link>
                <Link
                  href="/login/ngo"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition flex items-center space-x-1.5"
                >
                  <Users className="h-3.5 w-3.5 text-sky-400" />
                  <span>Field NGO</span>
                </Link>
                <Link
                  href="/login/municipal"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition flex items-center space-x-1.5"
                >
                  <Building2 className="h-3.5 w-3.5 text-amber-400" />
                  <span>Municipal</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center space-x-2">
            {badge && (
              <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border ${badge.border} ${badge.bg}`}>
                <badge.icon className={`h-3.5 w-3.5 ${badge.text}`} />
                <span className={`text-[10px] font-bold ${badge.text}`}>
                  {badge.label.split(' ')[0]}
                </span>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl border border-white/[0.1] bg-slate-900 text-slate-300 hover:text-white"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#060B16] px-4 pt-3 pb-6 space-y-4 shadow-2xl animate-in slide-in-from-top-2 duration-200">
          {session ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-white/[0.08] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{session.displayName}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{session.email}</div>
                </div>
                {badge && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badge.border} ${badge.text}`}>
                    {badge.label}
                  </span>
                )}
              </div>

              {/* Portal Links based on role */}
              <div className="space-y-1">
                {session.role === 'USER' && (
                  <>
                    <Link
                      href="/user/dashboard"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/60 text-xs font-semibold text-slate-200"
                    >
                      <span>Citizen Dashboard</span>
                      <ChevronRight className="h-4 w-4 text-emerald-400" />
                    </Link>
                    <Link
                      href="/user/report"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-xs font-semibold text-emerald-300"
                    >
                      <span>Report Civic Issue</span>
                      <ChevronRight className="h-4 w-4 text-emerald-400" />
                    </Link>
                    <Link
                      href="/user/complaints"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/60 text-xs font-semibold text-slate-200"
                    >
                      <span>My Complaints &amp; Proofs</span>
                      <ChevronRight className="h-4 w-4 text-emerald-400" />
                    </Link>
                  </>
                )}

                {session.role === 'NGO' && (
                  <>
                    <Link
                      href="/ngo/dashboard"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/60 text-xs font-semibold text-slate-200"
                    >
                      <span>NGO Console</span>
                      <ChevronRight className="h-4 w-4 text-sky-400" />
                    </Link>
                    <Link
                      href="/ngo/verify"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sky-600/20 border border-sky-500/30 text-xs font-semibold text-sky-300"
                    >
                      <span>Nearby Verification Queue</span>
                      <ChevronRight className="h-4 w-4 text-sky-400" />
                    </Link>
                    <Link
                      href="/ngo/quests"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/60 text-xs font-semibold text-slate-200"
                    >
                      <span>Active Quests &amp; Proofs</span>
                      <ChevronRight className="h-4 w-4 text-sky-400" />
                    </Link>
                  </>
                )}

                {session.role === 'MUNICIPAL' && (
                  <>
                    <Link
                      href="/municipal/dashboard"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/60 text-xs font-semibold text-slate-200"
                    >
                      <span>Authority Command</span>
                      <ChevronRight className="h-4 w-4 text-amber-400" />
                    </Link>
                    <Link
                      href="/municipal/inbox"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-600/20 border border-amber-500/30 text-xs font-semibold text-amber-300"
                    >
                      <span>Verified Issues Inbox</span>
                      <ChevronRight className="h-4 w-4 text-amber-400" />
                    </Link>
                  </>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-bold transition"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out of Portal</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block px-1">
                Select Portal Login:
              </span>
              <Link
                href="/login/user"
                className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-white"
              >
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-emerald-400" />
                  <span>Citizen (Anonymous Reporter)</span>
                </div>
                <ChevronRight className="h-4 w-4 text-emerald-400" />
              </Link>
              <Link
                href="/login/ngo"
                className="flex items-center justify-between p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs font-bold text-white"
              >
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-sky-400" />
                  <span>Field NGO (On-Ground Verifier)</span>
                </div>
                <ChevronRight className="h-4 w-4 text-sky-400" />
              </Link>
              <Link
                href="/login/municipal"
                className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-white"
              >
                <div className="flex items-center space-x-2">
                  <Building2 className="h-4 w-4 text-amber-400" />
                  <span>Municipal Authority (Resolver)</span>
                </div>
                <ChevronRight className="h-4 w-4 text-amber-400" />
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
