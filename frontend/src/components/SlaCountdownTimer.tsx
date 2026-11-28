'use client';

import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface SlaTimerProps {
  deadline: string;
  label?: string;
}

export default function SlaCountdownTimer({ deadline, label = 'SLA Countdown' }: SlaTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number; isBreached: boolean }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isBreached: false
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const target = new Date(deadline).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isBreached: true });
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds, isBreached: false });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (timeLeft.isBreached) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-rose-950/80 text-rose-400 border border-rose-800 text-xs font-mono font-bold">
        <AlertTriangle className="h-3.5 w-3.5" />
        <span>SLA BREACHED &bull; Escalated to Higher-Ups</span>
      </span>
    );
  }

  const isUrgent = timeLeft.hours < 4;

  return (
    <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded border text-xs font-mono font-semibold ${
      isUrgent
        ? 'bg-amber-950/60 text-amber-300 border-amber-800'
        : 'bg-slate-900 text-slate-300 border-slate-700'
    }`}>
      <Clock className="h-3.5 w-3.5 text-amber-400" />
      <span>
        {label}: {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    </span>
  );
}
