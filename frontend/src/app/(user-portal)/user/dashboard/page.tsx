'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  PlusCircle, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Inbox
} from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function CitizenDashboard() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);

  const loadData = () => {
    setIssues(getStoredIssues());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const totalReports = issues.length;
  const activeSla = issues.filter(
    (i) => i.status !== 'SOLVED_BY_MUNICIPAL' && i.status !== 'SOLVED_BY_NGO' && i.status !== 'FAKE_REJECTED'
  ).length;
  const solvedReports = issues.filter(
    (i) => i.status === 'SOLVED_BY_MUNICIPAL' || i.status === 'SOLVED_BY_NGO'
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider block">
            Citizen Command &bull; Ward 101 Indiranagar
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">Anonymous Citizen Hub</h1>
          <p className="text-xs text-slate-400 mt-1">
            Photo metadata address extraction &bull; Nearest-NGO routing &bull; Closed-loop solved photo proofs
          </p>
        </div>

        <Link
          href="/user/report"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Report New Civic Defect</span>
        </Link>
      </div>

      {/* Stats Cards - Real Dynamic Data */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl space-y-1.5">
          <span className="text-[11px] uppercase font-mono tracking-wider text-slate-400">Total Submissions</span>
          <div className="text-3xl font-black text-white font-mono">{totalReports} Reports</div>
          <p className="text-[11px] text-emerald-400 font-medium">100% Identity Shielded</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-1.5">
          <span className="text-[11px] uppercase font-mono tracking-wider text-slate-400">Under Active SLA</span>
          <div className="text-3xl font-black text-amber-400 font-mono">{activeSla} Active</div>
          <p className="text-[11px] text-slate-400">Real-time SLA Countdown</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-1.5">
          <span className="text-[11px] uppercase font-mono tracking-wider text-slate-400">Solved &amp; Verified</span>
          <div className="text-3xl font-black text-teal-400 font-mono">{solvedReports} Solved</div>
          <p className="text-[11px] text-teal-400 font-medium">Verified with Completion Photo</p>
        </div>
      </div>

      {/* Action Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          href="/user/report"
          className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <PlusCircle className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-emerald-400 flex items-center justify-between">
            <span>Report a Civic Defect</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Snap or upload a photo. Street address and GPS are automatically extracted from photo metadata. Automatically assigned to the nearest active field NGO.
          </p>
        </Link>

        <Link
          href="/user/complaints"
          className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-teal-400 flex items-center justify-between">
            <span>Track Complaints &amp; Solved Proofs</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Live 4-stage tracking: see when the assigned NGO verifies the issue on site, when it is forwarded to Municipal, and view the final completion photo proof.
          </p>
        </Link>
      </div>
    </div>
  );
}
