'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/hooks/redux';
import { hydrateFromStorage } from '@/store/slices/authSlice';

export default function RootPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateFromStorage());
    const token = localStorage.getItem('mb_token');
    router.replace(token ? '/dashboard' : '/login');
  }, [dispatch, router]);

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-navy-800 flex items-center justify-center animate-float">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fdf9f0" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <p className="text-navy-600 text-sm">Loading…</p>
      </div>
    </div>
  );
}
