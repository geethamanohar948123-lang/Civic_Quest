'use client';

import React, { useEffect, useState } from 'react';
import { Award, ShieldCheck, Building2 } from 'lucide-react';
import { getStoredIssues, getStoredEscalations, CivicIssue, EscalationRecord } from '@/services/civicIssueStore';

export default function UserAccountabilityPage() {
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

  const total = issues.length;
  const solved = issues.filter((i) => i.status === 'SOLVED_BY_MUNICIPAL' || i.status === 'SOLVED_BY_NGO').length;
  const solvedRate = total > 0 ? ((solved / total) * 100).toFixed(1) + '%' : '100.0%';
  const breaches = escalations.length;
  const trustScore = Math.min(100, Math.max(0, 80.0 + solved * 1.5 - breaches * 5.0)).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Public Accountability &amp; SLA Compliance</h1>
        <p className="text-xs text-slate-400 mt-1">
          Ward-level Municipal Trust Scores, resolution compliance rates, and Higher-Up escalation audits based on real verified work.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400">Ward 101 Command</span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
              Trust Score: {trustScore}/100
            </span>
          </div>

          <h3 className="font-bold text-white text-base">Indiranagar Central Operational Sector</h3>

          <div className="space-y-2 text-xs text-slate-300 pt-3 border-t border-white/[0.08]">
            <div className="flex justify-between">
              <span>Total Reported Issues:</span>
              <span className="font-bold text-white font-mono">{total} Defects</span>
            </div>
            <div className="flex justify-between">
              <span>Verified Resolution Rate:</span>
              <span className="font-bold text-emerald-400 font-mono">{solvedRate}</span>
            </div>
            <div className="flex justify-between">
              <span>Higher-Up SLA Escalations:</span>
              <span className="font-bold text-rose-400 font-mono">{breaches} breaches</span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-sky-400 flex items-center space-x-1.5">
              <ShieldCheck className="h-4 w-4" />
              <span>Verifiable Institutional Proof-of-Work</span>
            </span>
            <h4 className="text-base font-bold text-white">No Promissory Rhetoric</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Institutional Trust Scores cannot be inflated manually. Every point gained requires a 3-photo verified completion fix, and every SLA timeout incurs a hard 5.00 point penalty reported to District Grievance Authorities.
            </p>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-xl border border-white/[0.06] text-xs text-slate-300 flex items-center justify-between">
            <span className="text-slate-400">Current Status:</span>
            <span className="text-emerald-400 font-semibold font-mono">
              {breaches === 0 ? 'Optimal SLA Compliance' : 'Escalation Under Review'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
