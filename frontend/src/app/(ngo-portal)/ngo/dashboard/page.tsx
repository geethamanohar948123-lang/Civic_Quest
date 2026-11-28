'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Radio
} from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function NgoDashboard() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);

  const loadData = () => {
    setIssues(getStoredIssues());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const pendingCheck = issues.filter((i) => i.status === 'SUBMITTED_AI_SCREENED').length;
  const groundVerified = issues.filter((i) => i.isNgoVerified).length;
  const directRepairs = issues.filter((i) => i.status === 'SOLVED_BY_NGO').length;
  const municipalHandoff = issues.filter(
    (i) => i.status === 'VERIFIED_REPORTED_TO_MUNICIPAL' || i.status === 'SOLVED_BY_MUNICIPAL'
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono font-bold text-sky-400 mb-1">
            <Radio className="h-3.5 w-3.5 text-sky-400 animate-pulse" />
            <span>Operational Base &bull; Ref: NGO-7A41B9</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Field NGO Operations Console</h1>
          <p className="text-xs text-slate-400 mt-1">
            Geospatial issue verification &bull; Ground-truth confirmation &bull; Direct rapid repair or Municipal handoff
          </p>
        </div>

        <Link
          href="/ngo/verify"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition shadow-lg shadow-sky-600/30 self-start sm:self-auto"
        >
          <MapPin className="h-4 w-4" />
          <span>Launch Verification Queue</span>
        </Link>
      </div>

      {/* Operational Civic Impact Metrics - Dynamic Real Data */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-mono">Pending Check</span>
          <div className="text-2xl font-black text-white font-mono">{pendingCheck} Issues</div>
          <p className="text-[11px] text-sky-400">Within 5km PostGIS Sector</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-mono">Ground Verified</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">{groundVerified} Verified</div>
          <p className="text-[11px] text-slate-400">Confirmed on site</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-mono">Direct Repairs</span>
          <div className="text-2xl font-black text-teal-400 font-mono">{directRepairs} Solved</div>
          <p className="text-[11px] text-slate-400">Fixed directly by NGO crew</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-mono">Municipal Handoff</span>
          <div className="text-2xl font-black text-amber-400 font-mono">{municipalHandoff} Escalated</div>
          <p className="text-[11px] text-slate-400">Under 48h Ward SLA</p>
        </div>
      </div>

      {/* Action Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          href="/ngo/verify"
          className="glass-panel glass-panel-hover p-6 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-sky-400 flex items-center justify-between">
            <span>Nearby Verification Queue</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Review reported issues within your operational sector. Conduct physical on-site checks, verify authenticity, and branch into direct resolution or municipal forwarding.
          </p>
        </Link>

        <Link
          href="/ngo/quests"
          className="glass-panel glass-panel-hover p-6 rounded-2xl group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-base group-hover:text-teal-400 flex items-center justify-between">
            <span>Active Quests &amp; Closed-Loop Proofs</span>
            <ArrowRight className="h-4 w-4" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Upload solved &ldquo;after&rdquo; photos for claimed quests, and track verified Municipal resolution updates with photo proof.
          </p>
        </Link>
      </div>
    </div>
  );
}
