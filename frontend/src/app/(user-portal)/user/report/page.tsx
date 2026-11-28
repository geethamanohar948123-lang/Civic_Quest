'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import PhotoUploadSlot from '@/components/PhotoUploadSlot';
import { Send, CheckCircle2, Shield, ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { createNewIssue } from '@/services/civicIssueStore';

export default function UserReportPage() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [photoData, setPhotoData] = useState<{
    photoUrl: string;
    latitude: number;
    longitude: number;
    extractedAddress: string;
    exifJson: string;
    timestamp: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoData) {
      alert('Please upload a photo so that address and GPS location can be extracted from metadata.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const issue = createNewIssue({
        address: photoData.extractedAddress,
        description: description,
        photoUrl: photoData.photoUrl,
        latitude: photoData.latitude,
        longitude: photoData.longitude,
        timestamp: photoData.timestamp,
      });

      setSubmitting(false);
      setSubmittedCode(issue.trackingCode);
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/user/dashboard"
        className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Report Civic Defect</h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload photo of the defect. Street address &amp; GPS coordinates are automatically extracted from photo metadata.
        </p>
      </div>

      {submittedCode ? (
        <div className="glass-panel p-8 rounded-2xl text-center space-y-4 border-emerald-500/30">
          <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black text-white">Complaint Submitted &amp; Routed</h2>
          <div className="p-3 bg-slate-950/80 rounded-xl border border-white/[0.08] max-w-xs mx-auto">
            <span className="text-xs text-slate-400 block font-mono">Tracking Code:</span>
            <span className="text-xl font-mono font-bold text-emerald-400">{submittedCode}</span>
          </div>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            Your complaint has been automatically assigned to the nearest active NGO for on-site physical check. You will be updated when the NGO verifies the issue.
          </p>
          <div className="pt-2">
            <button
              onClick={() => router.push('/user/complaints')}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-lg shadow-emerald-600/30"
            >
              Track Complaint Status
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Automatic Metadata Photo Slot */}
          <PhotoUploadSlot
            label="Upload Civic Issue Photo"
            subLabel="Photo EXIF metadata will automatically extract GPS coordinates and street address."
            onPhotoProcessed={setPhotoData}
            accentColor="user"
          />

          {/* Description Input */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Describe the Civic Defect
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Describe the issue, landmarks, danger level, or any surrounding hazards..."
                className="w-full rounded-xl border border-white/[0.08] bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-300 flex items-start space-x-2.5">
              <Lock className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
              <span className="leading-relaxed">
                Mutual Anonymity: Your personal profile details are not sent with this complaint. Only the photo, metadata address, and description are routed to the nearest verifying NGO.
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3.5 text-sm font-bold text-white transition shadow-lg shadow-emerald-600/30 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Submitting & Routing to Nearest NGO...' : 'Submit Complaint Anonymously'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
