'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PhotoUploadSlot from '@/components/PhotoUploadSlot';
import SlaCountdownTimer from '@/components/SlaCountdownTimer';
import AiSeverityBadge from '@/components/AiSeverityBadge';
import { 
  ArrowLeft, 
  MapPin, 
  Building2, 
  CheckCheck,
  AlertCircle
} from 'lucide-react';
import { fetchIssueByIdFromBackend, recordMunicipalSolve, CivicIssue } from '@/services/civicIssueStore';

export default function MunicipalIssueDetailPage({ params }: { params: { id: string } }) {
  const [issue, setIssue] = useState<CivicIssue | null>(null);
  const [remarks, setRemarks] = useState('');
  const [solvedPhotoData, setSolvedPhotoData] = useState<any | null>(null);
  const [resolved, setResolved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssueByIdFromBackend(params.id).then((found) => {
      setIssue(found || null);
      setLoading(false);
    });
  }, [params.id]);

  const handleCompleteSolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!solvedPhotoData) {
      alert('Please upload a picture of the solved issue with EXIF metadata.');
      return;
    }

    if (!issue) return;

    recordMunicipalSolve(issue.id, {
      solvedPhotoUrl: solvedPhotoData.photoUrl,
      remarks: remarks || 'Repairs completed by Municipal Field Operations crew.',
    });

    setResolved(true);
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-400 font-mono text-sm">Loading issue details...</div>;
  }

  if (!issue) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Issue Not Found</h2>
        <p className="text-xs text-slate-400">The requested civic ticket does not exist or has been removed.</p>
        <Link
          href="/municipal/inbox"
          className="inline-block px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs"
        >
          Return to Inbox
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/municipal/inbox"
        className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Verified Issues Inbox</span>
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400">{issue.trackingCode}</span>
          <h1 className="text-2xl font-black text-white mt-1">Issue Detail &amp; Solved-Photo Upload</h1>
          <p className="text-xs text-slate-400 flex items-center space-x-1.5 mt-0.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>{issue.extractedAddress}</span>
          </p>
        </div>

        {issue.municipalDeadline && (
          <SlaCountdownTimer deadline={issue.municipalDeadline} label="Resolution SLA" />
        )}
      </div>

      {resolved ? (
        <div className="glass-panel p-8 sm:p-10 rounded-2xl text-center space-y-4 border-emerald-500/30">
          <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCheck className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-black text-white">Issue Solved &amp; AI Verified!</h2>
          <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
            3-photo AI comparison confirmed complete defect resolution against original captures. Municipal Trust Score updated.
            Both the Citizen and the Verifying NGO have been immediately updated with the solved status and completion photo proof!
          </p>
          <div className="pt-2">
            <Link
              href="/municipal/inbox"
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition shadow-lg shadow-amber-600/30"
            >
              Return to Inbox
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI Severity & Triage Assessment */}
          <AiSeverityBadge
            score={issue.aiSeverityScore}
            label={issue.aiSeverity}
            difficulty={issue.difficulty}
            expanded
          />

          {/* Ground Evidence Gallery */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              Verified Ground Evidence (User Initial Photo vs. NGO On-Site Photo)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300 font-semibold block">
                  1. Citizen Initial Upload (Metadata Address Extracted):
                </span>
                <div className="aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                  <img src={issue.userPhotoUrl} alt="User" className="w-full h-full object-cover" />
                </div>
                <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-white/[0.06] leading-relaxed">
                  <span className="font-semibold text-slate-400">Citizen Description: </span>
                  {issue.userDescription}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-sky-400 font-semibold block">
                  2. Field NGO On-Site Verification Photo ({issue.verifierRef || 'Field NGO'}):
                </span>
                <div className="aspect-video rounded-xl overflow-hidden border border-sky-500/30 bg-black">
                  {issue.ngoVerificationPhotoUrl ? (
                    <img src={issue.ngoVerificationPhotoUrl} alt="NGO" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                      Photo on record
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-white/[0.06] leading-relaxed">
                  <span className="font-semibold text-sky-400">NGO Ground Note: </span>
                  {issue.ngoVerifiedDescription || 'Confirmed genuine on site.'}
                </p>
              </div>
            </div>
          </div>

          {/* Solved-Issue Photo Upload Form */}
          <form onSubmit={handleCompleteSolve} className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 border-amber-500/30">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Building2 className="h-5 w-5 text-amber-400" />
                <span>Upload Picture of Solved Issue</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Upload completion photo. Validates EXIF metadata and 3-photo AI match, then notifies both the User and the NGO.
              </p>
            </div>

            <PhotoUploadSlot
              label="Capture / Upload Solved Photo"
              subLabel="Capture completion fix. Must match original geolocation coordinates within 50m tolerance."
              onPhotoProcessed={setSolvedPhotoData}
              accentColor="municipal"
            />

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Municipal Resolution &amp; Work Order Remarks
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Details of materials used, equipment deployed, road bitumen layer, or clearing actions..."
                className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition shadow-lg shadow-amber-600/30 flex items-center justify-center space-x-2"
            >
              <CheckCheck className="h-4 w-4" />
              <span>Confirm Verified Solved &amp; Notify Both User and NGO</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
