'use client';

import React, { useEffect, useState } from 'react';
import AiSeverityBadge from '@/components/AiSeverityBadge';
import { History, MapPin, CheckCheck, XCircle, Building2, Sparkles, Clock } from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function NgoHistoryPage() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'MUNICIPAL' | 'DIRECT' | 'REJECTED'>('ALL');

  const loadData = () => {
    const all = getStoredIssues();
    // All issues that NGO has already inspected/processed
    setIssues(all.filter((i) => i.status !== 'SUBMITTED_AI_SCREENED'));
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const filteredIssues = issues.filter((item) => {
    if (filter === 'MUNICIPAL') {
      return item.status === 'VERIFIED_REPORTED_TO_MUNICIPAL' || item.status === 'SOLVED_BY_MUNICIPAL';
    }
    if (filter === 'DIRECT') {
      return item.status === 'VERIFIED_CLAIMED_BY_NGO' || item.status === 'SOLVED_BY_NGO';
    }
    if (filter === 'REJECTED') {
      return item.status === 'FAKE_REJECTED';
    }
    return true;
  });

  const getStatusBadge = (status: CivicIssue['status']) => {
    switch (status) {
      case 'SOLVED_BY_MUNICIPAL':
        return {
          label: 'Solved by Municipal',
          cls: 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border-emerald-500/30',
          Icon: CheckCheck,
        };
      case 'SOLVED_BY_NGO':
        return {
          label: 'Solved Directly by NGO',
          cls: 'bg-teal-500/15 text-teal-500 dark:text-teal-400 border-teal-500/30',
          Icon: Sparkles,
        };
      case 'VERIFIED_REPORTED_TO_MUNICIPAL':
        return {
          label: 'Forwarded to Municipal',
          cls: 'bg-amber-500/15 text-amber-500 dark:text-amber-400 border-amber-500/30',
          Icon: Building2,
        };
      case 'VERIFIED_CLAIMED_BY_NGO':
        return {
          label: 'Claimed for NGO Repair',
          cls: 'bg-sky-500/15 text-sky-500 dark:text-sky-400 border-sky-500/30',
          Icon: Clock,
        };
      case 'FAKE_REJECTED':
        return {
          label: 'Rejected (Fake / Staged)',
          cls: 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30',
          Icon: XCircle,
        };
      default:
        return {
          label: status,
          cls: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
          Icon: Clock,
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">NGO Verification &amp; Action History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete audit log of all incidents you physically inspected, forwarded to Municipal, solved directly, or rejected.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: `All (${issues.length})` },
            { id: 'MUNICIPAL', label: 'Municipal Handoff' },
            { id: 'DIRECT', label: 'Direct NGO Repairs' },
            { id: 'REJECTED', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/[0.08]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredIssues.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-14 w-14 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <History className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No History Records Found</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Once you inspect and verify issues in the Nearby Verification Queue, your complete verification &amp; resolution trail will be recorded here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIssues.map((item) => {
            const st = getStatusBadge(item.status);
            const StIcon = st.Icon;
            return (
              <div key={item.id} className="glass-panel p-6 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-400">{item.trackingCode}</span>
                      <AiSeverityBadge score={item.aiSeverityScore} label={item.aiSeverity} />
                      <span className="text-xs text-slate-400 font-mono">
                        {item.ngoVerifiedAt || new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{item.extractedAddress}</span>
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-mono font-bold self-start sm:self-auto ${st.cls}`}
                  >
                    <StIcon className="h-3.5 w-3.5" />
                    <span>{st.label}</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/[0.06] text-xs space-y-1">
                  <span className="text-slate-400 font-semibold block">NGO Ground Inspection Note:</span>
                  <p className="text-slate-200">{item.ngoVerifiedDescription || item.userDescription}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium block">1. Citizen Report Photo</span>
                    <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                      <img src={item.userPhotoUrl} alt="Citizen" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  {item.ngoVerificationPhotoUrl && (
                    <div className="space-y-1">
                      <span className="text-sky-400 font-medium block">2. NGO On-Site Check</span>
                      <div className="aspect-video rounded-xl overflow-hidden border border-sky-500/30 bg-black">
                        <img src={item.ngoVerificationPhotoUrl} alt="NGO Check" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  )}
                  {item.solvedPhotoUrl && (
                    <div className="space-y-1">
                      <span className="text-emerald-400 font-medium block">3. Final Solved Proof</span>
                      <div className="aspect-video rounded-xl overflow-hidden border border-emerald-500/30 bg-black">
                        <img src={item.solvedPhotoUrl} alt="Solved" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
