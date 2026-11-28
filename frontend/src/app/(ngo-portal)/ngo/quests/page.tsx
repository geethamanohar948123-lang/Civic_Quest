'use client';

import React, { useEffect, useState } from 'react';
import PhotoUploadSlot from '@/components/PhotoUploadSlot';
import { Sparkles, CheckCircle2, Clock, MapPin, Building2, CheckCheck, Inbox } from 'lucide-react';
import { getStoredIssues, recordNgoDirectSolve, CivicIssue } from '@/services/civicIssueStore';

export default function NgoQuestsPage() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [selectedQuestForSolve, setSelectedQuestForSolve] = useState<CivicIssue | null>(null);
  const [solveSuccess, setSolveSuccess] = useState(false);

  const loadData = () => {
    setIssues(getStoredIssues());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const claimedQuests = issues.filter((i) => i.status === 'VERIFIED_CLAIMED_BY_NGO');
  const municipalSolvedUpdates = issues.filter((i) => i.status === 'SOLVED_BY_MUNICIPAL');

  const handleSolvedUpload = (data: any) => {
    if (!selectedQuestForSolve) return;
    setTimeout(() => {
      recordNgoDirectSolve(selectedQuestForSolve.id, {
        solvedPhotoUrl: data.photoUrl,
        remarks: 'Fixed directly on ground by NGO field response team.',
      });
      setSolveSuccess(true);
      loadData();
    }, 1000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Active Field Quests &amp; Closed-Loop Proofs</h1>
        <p className="text-xs text-slate-400 mt-1">
          Resolve claimed quests with &ldquo;after&rdquo; photo verification, and track Municipal resolution proof for issues you forwarded.
        </p>
      </div>

      {/* Claimed Quests */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <span>Claimed for NGO Field Resolution</span>
        </h2>

        {selectedQuestForSolve ? (
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border-sky-500/40 space-y-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-xs font-mono text-sky-400 font-bold">{selectedQuestForSolve.trackingCode}</span>
                <h3 className="text-xl font-bold text-white">Upload Solved &ldquo;After&rdquo; Photo</h3>
              </div>
              <button
                onClick={() => {
                  setSelectedQuestForSolve(null);
                  setSolveSuccess(false);
                }}
                className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800"
              >
                Cancel
              </button>
            </div>

            {solveSuccess ? (
              <div className="p-8 rounded-xl bg-emerald-950/40 border border-emerald-800 text-center space-y-2">
                <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
                <h4 className="text-lg font-bold text-white">3-Photo AI Verification Passed!</h4>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Visual continuity confirmed and reported defect resolved. Citizen has been notified immediately with completion photo proof.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <PhotoUploadSlot
                  label="Upload Completion Photo"
                  subLabel="System validates on-site GPS metadata and runs 3-way visual continuity check."
                  onPhotoProcessed={handleSolvedUpload}
                  accentColor="ngo"
                />
              </div>
            )}
          </div>
        ) : claimedQuests.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center space-y-2 border-dashed border-white/[0.1]">
            <p className="text-xs text-slate-400">
              No active claimed quests. When you verify an issue and select &ldquo;Direct NGO Field Repair&rdquo;, it will appear here for photo resolution.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {claimedQuests.map((q) => (
              <div key={q.id} className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <span className="text-xs font-mono text-sky-400 font-bold">{q.trackingCode}</span>
                  <h3 className="text-white font-bold text-base flex items-center space-x-1.5">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{q.extractedAddress}</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{q.ngoVerifiedDescription || q.userDescription}</p>
                </div>
                <button
                  onClick={() => setSelectedQuestForSolve(q)}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition shadow-md self-start sm:self-auto"
                >
                  Upload Solved Photo
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Closed-Loop Municipal Solved Proofs */}
      <div className="space-y-4 pt-6 border-t border-white/[0.08]">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <CheckCheck className="h-4 w-4 text-emerald-400" />
          <span>Closed-Loop Notifications: Solved by Municipal Authority</span>
        </h2>
        <p className="text-xs text-slate-400">
          Issues you previously verified on site and forwarded to Municipal under the 48h SLA:
        </p>

        {municipalSolvedUpdates.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center space-y-2 border-dashed border-white/[0.1]">
            <p className="text-xs text-slate-400">
              No Municipal-solved notifications yet. When Municipal resolves tickets you forwarded, verified before/after proofs will automatically be published here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {municipalSolvedUpdates.map((m) => (
              <div key={m.id} className="glass-panel p-6 rounded-2xl border-emerald-500/20 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-emerald-400 font-bold">{m.trackingCode}</span>
                      <span className="text-xs text-slate-400">&bull; Resolved: {m.solvedAt}</span>
                    </div>
                    <h4 className="text-white font-bold text-base mt-1 flex items-center space-x-1.5">
                      <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{m.extractedAddress}</span>
                    </h4>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 self-start sm:self-auto font-mono">
                    Closed-Loop Proof Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium block">Initial Defect Photo:</span>
                    <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                      <img src={m.userPhotoUrl} alt="Initial" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-emerald-400 font-medium block">Municipal Solved Proof:</span>
                    <div className="aspect-video rounded-xl overflow-hidden border border-emerald-500/30 bg-black">
                      <img src={m.solvedPhotoUrl} alt="Solved" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>

                {m.solvedRemarks && (
                  <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-white/[0.06]">
                    <span className="font-semibold text-emerald-400">Municipal Remarks: </span>
                    {m.solvedRemarks}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
