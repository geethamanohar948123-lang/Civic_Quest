'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSession } from '@/services/authService';
import { 
  PlusCircle, 
  Clock, 
  Award,
  Layers,
  Lock
} from 'lucide-react';

export default function UserPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'USER') {
      router.push('/login/user');
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (authorized === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const navItems = [
    { label: 'Dashboard', fullLabel: 'Citizen Dashboard', href: '/user/dashboard', icon: Layers },
    { label: 'Report Defect', fullLabel: 'Report Civic Issue', href: '/user/report', icon: PlusCircle },
    { label: 'Complaints', fullLabel: 'My Complaints & Proofs', href: '/user/complaints', icon: Clock },
    { label: 'Accountability', fullLabel: 'Public Accountability', href: '/user/accountability', icon: Award },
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
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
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

      {/* Desktop Citizen Sidebar */}
      <aside className="hidden md:block w-64 border-r border-slate-200 dark:border-white/[0.08] bg-white/70 dark:bg-[#060B16]/80 p-5 space-y-6 shrink-0">
        <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400">
            <Lock className="h-4 w-4" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
              Anonymity Active
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your identity is cryptographically masked. NGOs and Municipal authorities only see the incident evidence.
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
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.fullLabel}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
