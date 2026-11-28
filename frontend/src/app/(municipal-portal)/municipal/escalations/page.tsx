'use client';

import React, { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { getStoredEscalations, EscalationRecord } from '@/services/civicIssueStore';

export default function MunicipalEscalationsPage() {
  const [escalations, setEscalations] = useState<EscalationRecord[]>([]);

  const loadData = () => {
    setEscalations(getStoredEscalations());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicquest-storage-change', loadData);
    return () => window.removeEventListener('civicquest-storage-change', loadData);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Higher-Up Escalation Monitor</h1>
        <p className="text-xs text-slate-400 mt-1">
          Automated audit trail of dual-stage SLA breaches escalated to Higher-Up authorities.
        </p>
      </div>

      {escalations.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto border-dashed border-white/[0.15]">
          <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-white">Zero Higher-Up Escalations</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            All civic complaints in the system are currently compliant within their SLA time windows (24h NGO Verification &amp; 48h Municipal Resolution). If an SLA timer expires, an automated breach will be dispatched and logged here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {escalations.map((e) => (
            <div key={e.id} className="glass-panel p-6 rounded-2xl border-rose-900/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-rose-400">{e.code}</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
                  {e.breachStage}
                </span>
              </div>

              <h3 className="font-bold text-white text-base">{e.address}</h3>
              <p className="text-xs text-rose-300 leading-relaxed">{e.reason}</p>

              <div className="pt-3 border-t border-white/[0.08] text-xs text-slate-400 flex flex-col sm:flex-row sm:justify-between gap-1">
                <span>Escalated to: <span className="text-white font-medium">{e.escalatedTo}</span></span>
                <span className="font-mono">Logged: {e.date}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
