'use client';

import React, { useEffect, useState } from 'react';
import PhotoUploadSlot from '@/components/PhotoUploadSlot';
import SlaCountdownTimer from '@/components/SlaCountdownTimer';
import AiSeverityBadge from '@/components/AiSeverityBadge';
import { 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  XCircle, 
  Building2,
  Sparkles,
  Info,
  Inbox
} from 'lucide-react';
import { getStoredIssues, recordNgoVerification, CivicIssue } from '@/services/civicIssueStore';

export default function NgoVerifyPage() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [isGenuine, setIsGenuine] = useState(true);
  const [actualDescription, setActualDescription] = useState('');
  const [decision, setDecision] = useState<'ABLE_TO_SOLVE' | 'REPORT_TO_MUNICIPAL'>('REPORT_TO_MUNICIPAL');
  const [verificationPhoto, setVerificationPhoto] = useState<any | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = () => {
    const all = getStoredIssues();
    // Only issues awaiting verification
    setIssues(all.filter((i) => i.status === 'SUBMITTED_AI_SCREENED'));
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  const handleCompleteVerification = () => {
    if (!selectedIssue) return;
    if (isGenuine && !verificationPhoto) {
      alert('Please upload on-site verification photo with EXIF metadata.');
      return;
    }

    const updated = recordNgoVerification(selectedIssue.id, {
      isGenuine,
      actualDescription: actualDescription || selectedIssue.userDescription,
      verificationPhotoUrl: verificationPhoto ? verificationPhoto.photoUrl : '',
      decision,
    });

    if (!isGenuine) {
      setSuccessMessage('Issue marked as fake/staged. Rejected from system and logged.');
    } else if (decision === 'ABLE_TO_SOLVE') {
      setSuccessMessage('Verified genuine! Issue claimed for direct NGO field repair. Citizen notified: "Verified by Assigned NGO".');
    } else {
      setSuccessMessage('Verified genuine! Issue forwarded to Municipal Authority with 48h resolution SLA. Citizen notified: "Verified by Assigned NGO".');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Nearby Verification Console</h1>
        <p className="text-xs text-slate-400 mt-1">
          PostGIS Spatial Filter: Showing exclusively incidents located within your 5km operational sector. Citizen PII is strictly shielded.
        </p>
      </div>

      {successMessage ? (
        <div className="glass-panel p-8 rounded-2xl text-center space-y-4 border-sky-500/30">
          <div className="h-14 w-14 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-white">On-Ground Verification Recorded</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">{successMessage}</p>
          <button
            onClick={() => {
              setSuccessMessage(null);
              setSelectedIssue(null);
              setVerificationPhoto(null);
              setActualDescription('');
              loadData();
            }}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition"
          >
            Return to Verification Queue
          </button>
        </div>
      ) : selectedIssue ? (
        <div className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 border-sky-500/30">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <span className="text-xs font-mono text-sky-400 font-bold">{selectedIssue.trackingCode}</span>
              <h2 className="text-xl font-bold text-white">Ground Verification &amp; Capability Decision</h2>
            </div>
            <button
              onClick={() => setSelectedIssue(null)}
              className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800"
            >
              Back to Queue
            </button>
          </div>

          {/* Issue Snapshot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-semibold block">Citizen Photo (Metadata Address Extracted):</span>
              <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                <img src={selectedIssue.userPhotoUrl} alt="User" className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-white/[0.06] space-y-2.5 text-xs">
              <div className="flex justify-between items-start">
                <span className="text-slate-400">Extracted Location:</span>
                <span className="text-white font-medium text-right max-w-xs">{selectedIssue.extractedAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sector Distance:</span>
                <span className="text-sky-400 font-mono font-bold">{selectedIssue.distanceMeters}m from your base</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">AI Severity Assessment:</span>
                <AiSeverityBadge score={selectedIssue.aiSeverityScore} label={selectedIssue.aiSeverity} />
              </div>
              <div className="pt-2 border-t border-white/[0.06]">
                <span className="text-slate-400 block font-semibold mb-1">Citizen Description:</span>
                <p className="text-slate-200">{selectedIssue.userDescription}</p>
              </div>
            </div>
          </div>

          {/* Verification Photo Upload */}
          <PhotoUploadSlot
            label="Upload On-Site Verification Photo"
            subLabel="Must be captured at the incident location. System validates GPS within 50m tolerance."
            onPhotoProcessed={setVerificationPhoto}
            accentColor="ngo"
          />

          {/* Ground Authenticity Check */}
          <div className="p-5 rounded-xl bg-slate-950/80 border border-white/[0.08] space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-sky-400" />
              <span>Physical Ground-Truth Assessment</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsGenuine(true)}
                className={`p-3.5 rounded-xl text-left border transition flex items-center space-x-3 ${
                  isGenuine
                    ? 'border-emerald-500 bg-emerald-500/10 text-white'
                    : 'border-white/[0.08] bg-slate-900/50 text-slate-400'
                }`}
              >
                <CheckCircle2 className={`h-5 w-5 ${isGenuine ? 'text-emerald-400' : 'text-slate-500'}`} />
                <div>
                  <div className="text-xs font-bold">Genuine Civic Defect</div>
                  <div className="text-[11px] text-slate-400">Physical damage exists at reported location</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsGenuine(false)}
                className={`p-3.5 rounded-xl text-left border transition flex items-center space-x-3 ${
                  !isGenuine
                    ? 'border-rose-500 bg-rose-500/10 text-white'
                    : 'border-white/[0.08] bg-slate-900/50 text-slate-400'
                }`}
              >
                <XCircle className={`h-5 w-5 ${!isGenuine ? 'text-rose-400' : 'text-slate-500'}`} />
                <div>
                  <div className="text-xs font-bold">Fake / Staged / Nonexistent</div>
                  <div className="text-[11px] text-slate-400">No physical defect found on ground</div>
                </div>
              </button>
            </div>

            {isGenuine && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    On-Ground Actual Description &amp; Severity Note
                  </label>
                  <textarea
                    rows={3}
                    value={actualDescription}
                    onChange={(e) => setActualDescription(e.target.value)}
                    placeholder="Enter on-ground physical inspection findings (e.g., width of pothole, required equipment, hazards)..."
                    className="w-full rounded-xl border border-white/[0.08] bg-slate-900 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div className="pt-2 border-t border-white/[0.08] space-y-3">
                  <span className="text-xs font-bold text-white block">Capability &amp; Action Path Decision:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDecision('REPORT_TO_MUNICIPAL')}
                      className={`p-4 rounded-xl text-left border transition space-y-1 ${
                        decision === 'REPORT_TO_MUNICIPAL'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-white/[0.08] bg-slate-900/50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center space-x-2 text-xs font-bold text-amber-400">
                        <Building2 className="h-4 w-4" />
                        <span>Report to Municipal Authority</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Defect requires heavy municipal machinery, paving crews, or compactor trucks. Starts 48h Municipal SLA.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision('ABLE_TO_SOLVE')}
                      className={`p-4 rounded-xl text-left border transition space-y-1 ${
                        decision === 'ABLE_TO_SOLVE'
                          ? 'border-teal-500 bg-teal-500/10 text-white'
                          : 'border-white/[0.08] bg-slate-900/50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center space-x-2 text-xs font-bold text-teal-400">
                        <Sparkles className="h-4 w-4" />
                        <span>Direct NGO Field Repair</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        NGO field crew can fix directly (e.g., clearing storm drain, tree branch removal, minor waste clearance).
                      </p>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedIssue(null)}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCompleteVerification}
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition shadow-lg shadow-sky-600/30"
            >
              Confirm Ground Verification
            </button>
          </div>
        </div>
      ) : issues.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-16 w-16 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <Inbox className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Pending Verification Tasks</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            There are currently no unverified civic complaints in your 5km operational sector. When citizens submit new complaints, they will automatically be routed here for physical on-site check.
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
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-sky-400">{issue.trackingCode}</span>
                    <AiSeverityBadge score={issue.aiSeverityScore} label={issue.aiSeverity} />
                    <span className="text-xs text-slate-400">&bull; {issue.distanceMeters}m away from your base</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-mono">
                      {issue.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{issue.extractedAddress}</span>
                  </h3>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  {issue.verificationDeadline && (
                    <SlaCountdownTimer deadline={issue.verificationDeadline} label="Verification SLA" />
                  )}
                  <button
                    onClick={() => setSelectedIssue(issue)}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition shadow-md flex items-center space-x-1.5"
                  >
                    <span>Inspect &amp; Verify</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 text-xs">
                <div className="sm:col-span-1 aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                  <img src={issue.userPhotoUrl} alt="Issue" className="w-full h-full object-cover" />
                </div>
                <div className="sm:col-span-3 p-3 rounded-xl bg-slate-950/80 border border-white/[0.06] flex flex-col justify-between">
                  <div>
                    <span className="text-slate-400 font-semibold block mb-0.5">Reported Issue Description:</span>
                    <p className="text-slate-200">{issue.userDescription}</p>
                  </div>
                  <div className="text-[11px] text-slate-400 pt-2 flex items-center justify-between border-t border-white/[0.06] mt-2">
                    <span>AI Screening: <span className="text-amber-400 font-medium">{issue.aiSeverity}</span></span>
                    <span className="font-mono">Locked Timestamp: {new Date(issue.createdAt).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
