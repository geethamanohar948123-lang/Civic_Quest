'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import SlaCountdownTimer from '@/components/SlaCountdownTimer';
import { 
  MapPin, 
  CheckCircle2, 
  ShieldCheck, 
  CheckCheck,
  PlusCircle,
  Inbox,
  AlertCircle
} from 'lucide-react';
import { getStoredIssues, CivicIssue } from '@/services/civicIssueStore';

export default function UserComplaintsPage() {
  const [complaints, setComplaints] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setComplaints(getStoredIssues());
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const stages = [
    'Submitted & Screened',
    'Verified by Assigned NGO',
    'Reported to Municipal',
    'Issue Solved & Verified'
  ];

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-400 font-mono text-sm">
        Loading real-time complaints...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">My Complaints &amp; Solved Proofs</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time status updates: Submitted &rarr; Verified by Assigned NGO &rarr; Reported to Municipal &rarr; Issue Solved + completion photo proof.
          </p>
        </div>

        <Link
          href="/user/report"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Report New Defect</span>
        </Link>
      </div>

      {complaints.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <Inbox className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Complaints Submitted Yet</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            You have not reported any civic defects yet. Snap or upload a photo of a road pothole, garbage dump, or drainage issue to start tracking the real-time resolution pipeline.
          </p>
          <div className="pt-2">
            <Link
              href="/user/report"
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-600/30"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Report Your First Civic Defect</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {complaints.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 shadow-xl"
            >
              {/* Header info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-emerald-400 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                      {item.trackingCode}
                    </span>
                    <span className="text-xs text-slate-400">&bull; Verifier: Assigned Field NGO</span>
                    <span className="text-xs text-slate-500 font-mono">({new Date(item.createdAt).toLocaleDateString()})</span>
                  </div>
                  <h3 className="font-bold text-base text-white mt-1.5 flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{item.extractedAddress}</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 pl-6">
                    <span className="text-slate-500 font-medium">Your Report: </span>
                    {item.userDescription}
                  </p>
                </div>

                {item.status === 'SOLVED_BY_MUNICIPAL' || item.status === 'SOLVED_BY_NGO' ? (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1.5 self-start sm:self-auto font-mono">
                    <CheckCheck className="h-4 w-4" />
                    <span>Issue Solved &bull; Photo Verified</span>
                  </span>
                ) : item.status === 'FAKE_REJECTED' ? (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center space-x-1.5 self-start sm:self-auto font-mono">
                    <AlertCircle className="h-4 w-4" />
                    <span>Rejected during physical check</span>
                  </span>
                ) : item.municipalDeadline ? (
                  <SlaCountdownTimer deadline={item.municipalDeadline} label="Municipal Resolution SLA" />
                ) : item.verificationDeadline ? (
                  <SlaCountdownTimer deadline={item.verificationDeadline} label="NGO Verification Window" />
                ) : null}
              </div>

              {/* Stepper Timeline - Mobile Optimized */}
              <div className="pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  {stages.map((stg, idx) => (
                    <div key={stg} className="space-y-1.5 p-2 rounded-xl bg-slate-900/40 border border-white/[0.04]">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          idx <= item.stageIndex
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm shadow-emerald-500/50'
                            : 'bg-slate-800'
                        }`}
                      />
                      <span
                        className={`text-[10px] sm:text-[11px] leading-tight font-medium block ${
                          idx <= item.stageIndex ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {stg}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* NGO Ground Verification Details */}
              {item.isNgoVerified && (
                <div className="p-4 rounded-xl bg-sky-950/30 border border-sky-800/40 space-y-1.5 text-xs">
                  <span className="font-bold text-sky-400 flex items-center space-x-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    <span>On-Ground NGO Verification Note ({item.ngoVerifiedAt}):</span>
                  </span>
                  <p className="text-slate-200 leading-relaxed">{item.ngoVerifiedDescription || 'Physically inspected and verified genuine.'}</p>
                </div>
              )}

              {/* Closed-Loop Solved Proof Section */}
              {item.solvedPhotoUrl && (
                <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-400 flex items-center space-x-1.5">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Closed-Loop Solved Proof (Before vs. After):</span>
                    </span>
                    <span className="text-xs text-slate-400">
                      Solved by: <span className="text-slate-200 font-medium">{item.solvedByRole || 'Municipal Authority'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block">
                        1. Before (Your Initial Report Photo):
                      </span>
                      <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                        <img src={item.userPhotoUrl} alt="Initial" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-mono font-bold text-emerald-400 block">
                        2. After (Verified Solved Photo):
                      </span>
                      <div className="aspect-video rounded-xl overflow-hidden border border-emerald-500/40 bg-black">
                        <img src={item.solvedPhotoUrl} alt="Solved" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </div>

                  {item.solvedRemarks && (
                    <p className="text-xs text-slate-300 bg-slate-950/70 p-3 rounded-xl border border-white/[0.06]">
                      <span className="font-semibold text-emerald-400">Resolution Remarks: </span>
                      {item.solvedRemarks}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
