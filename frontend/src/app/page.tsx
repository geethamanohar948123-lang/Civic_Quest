'use client';

import React from 'react';
import Link from 'next/link';
import { 
  User, 
  Users, 
  Building2, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  ArrowRight, 
  Sparkles,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Lock,
  Layers,
  Radio,
  CheckCheck
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-20 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="text-center space-y-6 pt-6">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-sky-500/20 bg-sky-500/[0.08] text-sky-400 text-xs font-mono font-semibold">
          <Sparkles className="h-4 w-4" />
          <span>Team INOVEXA &bull; Next-Gen Civic Accountability Architecture</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Three Isolated Portals.{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-sky-300 to-amber-400 bg-clip-text text-transparent">
            Mutual Anonymity &amp; Dual-Stage SLA Escalations.
          </span>
        </h1>

        <p className="text-slate-400 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          CivicQuest eliminates grievance bottlenecks: citizens report anonymously with automatic photo-metadata address extraction; nearest field NGOs conduct ground checks without public competitive gaming; and Municipal authorities act exclusively on verified queues under strict SLA timers.
        </p>

        {/* 3 Dedicated Role Login Doors */}
        <div className="pt-8">
          <h2 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-bold mb-6">
            Select Your Dedicated Operational Portal
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Citizen Portal Card */}
            <Link
              href="/login/user"
              className="glass-panel glass-panel-hover p-8 rounded-3xl text-left group border-emerald-500/20 space-y-4 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <User className="h-6 w-6" />
              </div>

              <div>
                <div className="text-xl font-bold text-white group-hover:text-emerald-400 transition flex items-center justify-between">
                  <span>Citizen (User)</span>
                  <ArrowRight className="h-4 w-4 text-emerald-400 group-hover:translate-x-1 transition" />
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Upload issue photo with automatic metadata address extraction. Receive real-time updates when NGO verifies and when Municipal solves with completion photo proof.
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-emerald-400">
                <span>Identity 100% Anonymized</span>
                <span>/login/user &rarr;</span>
              </div>
            </Link>

            {/* Field NGO Card */}
            <Link
              href="/login/ngo"
              className="glass-panel glass-panel-hover p-8 rounded-3xl text-left group border-sky-500/20 space-y-4 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="h-12 w-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
                <Users className="h-6 w-6" />
              </div>

              <div>
                <div className="text-xl font-bold text-white group-hover:text-sky-400 transition flex items-center justify-between">
                  <span>Field NGO</span>
                  <ArrowRight className="h-4 w-4 text-sky-400 group-hover:translate-x-1 transition" />
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  PostGIS nearest-routing ensures NGOs only see nearby incidents. Conduct on-site checks, verify authenticity, and branch into direct field repair or municipal handoff.
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-sky-400">
                <span>Geospatial Sector Locked</span>
                <span>/login/ngo &rarr;</span>
              </div>
            </Link>

            {/* Municipal Authority Card */}
            <Link
              href="/login/municipal"
              className="glass-panel glass-panel-hover p-8 rounded-3xl text-left group border-amber-500/20 space-y-4 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                <Building2 className="h-6 w-6" />
              </div>

              <div>
                <div className="text-xl font-bold text-white group-hover:text-amber-400 transition flex items-center justify-between">
                  <span>Municipal Authority</span>
                  <ArrowRight className="h-4 w-4 text-amber-400 group-hover:translate-x-1 transition" />
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Inbox strictly filtered to NGO-verified incidents. Open dedicated detail pages, upload solved-issue photos, and update both User &amp; NGO with verifiable proof.
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-amber-400">
                <span>Verified Queue Only</span>
                <span>/login/municipal &rarr;</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Process Pipeline */}
      <div className="glass-panel p-8 sm:p-10 rounded-3xl space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold">
            End-to-End Architectural Workflow
          </span>
          <h2 className="text-2xl font-black text-white">Closed-Loop Resolution with Mutual Anonymity</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
          <div className="p-5 rounded-2xl bg-slate-950/60 border border-white/[0.06] space-y-2">
            <span className="text-xs font-mono font-bold text-emerald-400 block">Step 01 &bull; User</span>
            <h4 className="font-bold text-sm text-white">Photo Metadata Address Lock</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              GPS &amp; address extracted directly from camera metadata. Citizen identity is masked; complaint routed via PostGIS KNN to nearest field NGO.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950/60 border border-white/[0.06] space-y-2">
            <span className="text-xs font-mono font-bold text-sky-400 block">Step 02 &bull; Field NGO</span>
            <h4 className="font-bold text-sm text-white">Ground Verification &amp; Branch</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              NGO uploads on-site verification photo with 50m geofence check. Confirms ground truth, updates citizen, and decides: direct repair or Municipal forwarding.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950/60 border border-white/[0.06] space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400 block">Step 03 &bull; Municipal</span>
            <h4 className="font-bold text-sm text-white">Verified Inbox &amp; Solved Upload</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Municipal receives exclusively ground-verified issues under 48h SLA. Dedicated detail page allows uploading the completion photo.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950/60 border border-white/[0.06] space-y-2">
            <span className="text-xs font-mono font-bold text-rose-400 block">Step 04 &bull; Higher-Ups</span>
            <h4 className="font-bold text-sm text-white">Dual-Stage SLA Escalation</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              If NGO fails to verify (24h) OR Municipal fails to solve (48h), the system automatically escalates to Higher-Up Authorities with trust score penalty.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
