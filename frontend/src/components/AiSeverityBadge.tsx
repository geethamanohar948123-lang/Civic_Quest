'use client';

import React from 'react';
import { Sparkles, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface AiSeverityBadgeProps {
  score: number;
  label?: string;
  difficulty?: string;
  expanded?: boolean;
}

export default function AiSeverityBadge({
  score,
  label,
  difficulty,
  expanded = false,
}: AiSeverityBadgeProps) {
  const safeScore = typeof score === 'number' && !Number.isNaN(score) ? score : 5.2;

  const tier =
    safeScore >= 8.0
      ? {
          level: 'CRITICAL',
          classes: 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30',
          barColor: 'bg-rose-500',
          Icon: ShieldAlert,
          guidance: 'Immediate safety hazard. Prioritize rapid on-site inspection & dispatch.',
        }
      : safeScore >= 5.5
      ? {
          level: 'MODERATE',
          classes: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
          barColor: 'bg-amber-500',
          Icon: AlertTriangle,
          guidance: 'Infrastructure / utility defect. Standard municipal crew dispatch advised.',
        }
      : {
          level: 'STANDARD',
          classes: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
          barColor: 'bg-emerald-500',
          Icon: CheckCircle2,
          guidance: 'Localized sanitation or minor defect. Suitable for rapid NGO fix or routine pickup.',
        };

  const Icon = tier.Icon;

  if (!expanded) {
    return (
      <span
        className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold ${tier.classes}`}
      >
        <Sparkles className="h-3 w-3 shrink-0" />
        <span>AI Severity: {label || `${safeScore.toFixed(1)} / 10.0`}</span>
      </span>
    );
  }

  return (
    <div className={`p-4 rounded-xl border space-y-2 ${tier.classes}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-xs font-bold">
          <Icon className="h-4 w-4 shrink-0" />
          <span>AI Triage Severity: {label || `${safeScore.toFixed(1)} / 10.0`}</span>
        </div>
        {difficulty && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/10 dark:bg-black/30">
            {difficulty}
          </span>
        )}
      </div>

      {/* Visual severity meter */}
      <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full ${tier.barColor}`}
          style={{ width: `${Math.min(100, Math.max(10, safeScore * 10))}%` }}
        />
      </div>

      <p className="text-[11px] opacity-90 leading-relaxed">{tier.guidance}</p>
    </div>
  );
}
