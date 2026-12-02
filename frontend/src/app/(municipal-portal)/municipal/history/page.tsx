'use client';

import React, { useEffect, useState } from 'react';
import AiSeverityBadge from '@/components/AiSeverityBadge';
import { History, MapPin, CheckCheck, AlertTriangle } from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function MunicipalHistoryPage() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);

  const loadData = () => {
    const all = getStoredIssues();
    setIssues(
      all.filter(
        (i) => i.status === 'SOLVED_BY_MUNICIPAL' || i.status === 'ESCALATED_TO_HIGHER_UP'
      )
    );
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const solvedCount = issues.filter((i) => i.status === 'SOLVED_BY_MUNICIPAL').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Municipal Resolution History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Auditable proof-of-work ledger of all NGO-verified tickets resolved by Municipal crews with 3-photo verification.
          </p>
        </div>

        <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono self-start sm:self-auto">
          {solvedCount} Verified Resolutions
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
            <History className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No Resolved Tickets Yet</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            When you resolve NGO-verified issues from your inbox by uploading a solved picture, the complete Before/After proof-of-work record will be archived here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {issues.map((item) => (
            <div key={item.id} className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-400">{item.trackingCode}</span>
                    <AiSeverityBadge score={item.aiSeverityScore} label={item.aiSeverity} />
                    <span className="text-xs text-sky-400 font-mono">
                      Verified by: {item.verifierRef || 'Field NGO'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{item.extractedAddress}</span>
                  </h3>
                </div>

                {item.status === 'SOLVED_BY_MUNICIPAL' ? (
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold self-start sm:self-auto">
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Solved &bull; {item.solvedAt || 'Verified'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-mono font-bold self-start sm:self-auto">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Escalated to Higher-Up</span>
                  </span>
                )}
              </div>

              {/* 3-Photo Proof Gallery */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400 font-medium block">1. Citizen Initial Report</span>
                  <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                    <img src={item.userPhotoUrl} alt="Citizen" className="w-full h-full object-cover" />
                  </div>
                </div>
                {item.ngoVerificationPhotoUrl && (
                  <div className="space-y-1">
                    <span className="text-sky-400 font-medium block">2. NGO On-Site Verification</span>
                    <div className="aspect-video rounded-xl overflow-hidden border border-sky-500/30 bg-black">
                      <img src={item.ngoVerificationPhotoUrl} alt="NGO" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
                {item.solvedPhotoUrl && (
                  <div className="space-y-1">
                    <span className="text-emerald-400 font-medium block">3. Municipal Solved Photo</span>
                    <div className="aspect-video rounded-xl overflow-hidden border border-emerald-500/30 bg-black">
                      <img src={item.solvedPhotoUrl} alt="Solved" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              {item.solvedRemarks && (
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/[0.06] text-xs text-slate-300">
                  <span className="font-semibold text-emerald-400">Work Order Remarks: </span>
                  {item.solvedRemarks}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
