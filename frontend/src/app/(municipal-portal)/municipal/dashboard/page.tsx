'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Inbox, 
  AlertTriangle, 
  ArrowRight, 
  TrendingUp 
} from 'lucide-react';
import { getStoredIssues, getStoredEscalations, CivicIssue, EscalationRecord } from '@/services/civicIssueStore';

export default function MunicipalDashboard() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [escalations, setEscalations] = useState<EscalationRecord[]>([]);

  const loadData = () => {
    setIssues(getStoredIssues());
    setEscalations(getStoredEscalations());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const verifiedInboxCount = issues.filter((i) => i.status === 'VERIFIED_REPORTED_TO_MUNICIPAL').length;
  const solvedCount = issues.filter((i) => i.status === 'SOLVED_BY_MUNICIPAL').length;
  const escalatedCount = escalations.length;

  // Real-time trust score starting at 80.0, increasing by 1.5 per solve, dropping 5 per escalation
  const calculatedTrust = Math.min(100, Math.max(0, 80.0 + solvedCount * 1.5 - escalatedCount * 5.0)).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
            Ward 101 Command &bull; Indiranagar Central
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">Municipal Authority Workspace</h1>
          <p className="text-xs text-slate-400 mt-1">
            Exclusively filtered to NGO-verified civic complaints &bull; Solved-photo uploads &bull; Dual-stage Higher-Up escalations
          </p>
        </div>

        <Link
          href="/municipal/inbox"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition shadow-lg shadow-amber-600/30 self-start sm:self-auto"
        >
          <Inbox className="h-4 w-4" />
          <span>Open Verified Issues Inbox</span>
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Institutional Trust Score</span>
            <span className="text-xs font-mono text-emerald-400 flex items-center space-x-1">
              <TrendingUp className="h-3 w-3" />
              <span>Live SLA</span>
            </span>
          </div>
          <div className="text-3xl font-black text-amber-400 font-mono">
            {calculatedTrust} <span className="text-base text-slate-400 font-normal">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-400">+1.50 pts per verified solve</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">NGO-Verified Active Inbox</span>
          <div className="text-3xl font-black text-white font-mono">{verifiedInboxCount} Issues</div>
          <p className="text-[11px] text-amber-400">48h SLA Countdown Running</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Higher-Up Escalations</span>
          <div className="text-3xl font-black text-rose-400 font-mono">{escalatedCount} Breaches</div>
          <p className="text-[11px] text-rose-400 font-medium">Automatic SLA penalty (-5.00)</p>
        </div>
      </div>

      {/* Quick Action Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          href="/municipal/inbox"
          className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Inbox className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-amber-400 flex items-center justify-between">
            <span>Verified Issues Inbox</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Review ground-verified issues forwarded by field NGOs. Select an issue to open its detail page and upload a picture of the solved fix.
          </p>
        </Link>

        <Link
          href="/municipal/escalations"
          className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-rose-400 flex items-center justify-between">
            <span>Higher-Up Escalation Monitor</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Audit automatic dual-stage escalations dispatched to district collectors and municipal commissioners when resolution timeouts occur.
          </p>
        </Link>
      </div>
    </div>
  );
}
