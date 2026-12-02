'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSession } from '@/services/authService';
import { 
  MapPin, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Radio,
  History
} from 'lucide-react';

export default function NgoPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'NGO') {
      router.push('/login/ngo');
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (authorized === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div>
      </div>
    );
  }

  const navItems = [
    { label: 'Console', fullLabel: 'NGO Operations Console', href: '/ngo/dashboard', icon: Layers },
    { label: 'Nearby Verify', fullLabel: 'Nearby Verification Queue', href: '/ngo/verify', icon: MapPin },
    { label: 'Quests & Proofs', fullLabel: 'Active Quests & Solved Proofs', href: '/ngo/quests', icon: Sparkles },
    { label: 'History', fullLabel: 'Verification History', href: '/ngo/history', icon: History },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col md:flex-row w-full max-w-full">
      {/* Mobile Top Navigation Strip */}
      <div className="md:hidden border-b border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#060B16] px-3 py-2 sticky top-16 z-40 overflow-x-auto scrollbar-none">
        <div className="flex items-center space-x-2 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-white/[0.06]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Desktop NGO Sidebar */}
      <aside className="hidden md:block w-64 border-r border-slate-200 dark:border-white/[0.08] bg-white/70 dark:bg-[#060B16]/80 p-5 space-y-6 shrink-0">
        <div className="p-4 rounded-2xl border border-sky-500/20 bg-sky-500/[0.06] space-y-2">
          <div className="flex items-center space-x-2 text-sky-400">
            <Radio className="h-4 w-4 animate-pulse" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
              PostGIS Radius Active
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Geospatial routing restricts visibility strictly to issues within your 5km operational sector.
          </p>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.fullLabel}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-white/[0.08] text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center space-x-1.5 text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Mutual Anonymity Locked</span>
          </div>
          <p className="text-[10px] text-slate-400">
            Reporter identity is masked; your organization is identified only by your opaque token.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
