'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NgoLeaderboardRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/ngo/dashboard');
  }, [router]);

  return (
    <div className="flex h-64 items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
    </div>
  );
}
