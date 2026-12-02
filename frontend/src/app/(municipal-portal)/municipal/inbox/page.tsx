'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import SlaCountdownTimer from '@/components/SlaCountdownTimer';
import AiSeverityBadge from '@/components/AiSeverityBadge';
import { Inbox, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function MunicipalInboxPage() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);

  const loadData = () => {
    const all = getStoredIssues();
    // Exclusively ground-verified issues forwarded to Municipal
    setIssues(all.filter((i) => i.status === 'VERIFIED_REPORTED_TO_MUNICIPAL'));
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">NGO-Verified Issues Inbox</h1>
          <p className="text-xs text-slate-400 mt-1">
            Displaying ONLY issues physically verified by field NGOs. Select an issue to open its detail &amp; solved-photo upload page.
          </p>
        </div>
        <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono self-start sm:self-auto flex items-center space-x-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Filter: Status = VERIFIED_REPORTED_TO_MUNICIPAL</span>
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-16 w-16 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
            <Inbox className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-white">Verified Issues Inbox is Empty</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            There are currently no NGO-verified civic tickets awaiting municipal repair. Once a field NGO conducts on-site checks and forwards a defect under the 48h SLA, it will immediately appear in this filtered queue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="glass-panel glass-panel-hover p-6 rounded-2xl space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-amber-400 font-bold">{issue.trackingCode}</span>
                    <AiSeverityBadge score={issue.aiSeverityScore} label={issue.aiSeverity} />
                    <span className="text-slate-500">&bull;</span>
                    <span className="text-sky-400 font-mono font-semibold">Verified on Ground by: {issue.verifierRef || 'Field NGO'}</span>
                    <span className="text-slate-500">&bull;</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                      {issue.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{issue.extractedAddress}</span>
                  </h3>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                  {issue.municipalDeadline && (
                    <SlaCountdownTimer deadline={issue.municipalDeadline} label="Municipal Resolution SLA" />
                  )}
                  <Link
                    href={`/municipal/issues/${issue.id}`}
                    className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition shadow-md flex items-center space-x-1.5 self-start sm:self-auto"
                  >
                    <span>Open Detail &amp; Solved Upload Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-white/[0.06] text-xs text-slate-300">
                <span className="font-bold text-slate-400 block mb-0.5">NGO Verified Ground Summary:</span>
                <p className="leading-relaxed">{issue.ngoVerifiedDescription || issue.userDescription}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
