'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import { logout, hydrateFromStorage } from '@/store/slices/authSlice';
import toast from 'react-hot-toast';

interface DashboardLayoutProps {
  children: ReactNode;
}

function NavLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-navy-500 hover:text-navy-800 hover:bg-cream-200 text-sm font-medium transition-all"
    >
      {icon}
      {label}
    </Link>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    dispatch(hydrateFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Signed out');
    router.push('/login');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-navy-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-cream-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-navy-800 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <span className="font-semibold text-navy-900 text-sm" style={{ fontFamily: 'var(--font-fraunces)' }}>
                MedBuddy
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                href="/dashboard"
                label="Today"
                icon={
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0113.25 15H2.75A1.75 1.75 0 011 13.25V2.75zm1.75-.25a.25.25 0 00-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25V2.75a.25.25 0 00-.25-.25H2.75zM8 4a.75.75 0 01.75.75v3h3a.75.75 0 010 1.5h-3v3a.75.75 0 01-1.5 0v-3h-3a.75.75 0 010-1.5h3v-3A.75.75 0 018 4z" />
                  </svg>
                }
              />
              <NavLink
                href="/dashboard/medications"
                label="Medications"
                icon={
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M5.5 1a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM2.5 5.5a3 3 0 116 0 3 3 0 01-6 0z" />
                    <path d="M11.5 7a4.5 4.5 0 100 9 4.5 4.5 0 000-9zm-3 4.5a3 3 0 116 0 3 3 0 01-6 0z" />
                  </svg>
                }
              />
              <NavLink
                href="/dashboard/history"
                label="History"
                icon={
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0114.25 13H1.75A1.75 1.75 0 010 11.25v-7.5C0 2.784.784 2 1.75 2zm0 1.5a.25.25 0 00-.25.25v.5h13v-.5a.25.25 0 00-.25-.25H1.75zm-.25 2.25v5.5c0 .138.112.25.25.25h12.5a.25.25 0 00.25-.25V5.75h-13z" />
                  </svg>
                }
              />

              <NavLink
                href="/dashboard/settings"
                label="Settings"
                icon={
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path fillRule="evenodd" d="M7.429 1.525a6.593 6.593 0 011.142 0c.036.003.108.036.137.146l.289 1.105c.147.56.55.967.997 1.189.174.086.341.183.501.29.417.278.97.423 1.53.27l1.102-.303c.11-.03.175.016.195.046.219.31.41.641.57.99.032.07.014.151-.04.217l-.793.843c-.38.404-.475.974-.374 1.46a6.08 6.08 0 010 1.316c-.101.486-.006 1.056.374 1.46l.793.843c.054.066.072.147.04.217a6.587 6.587 0 01-.57.99c-.02.03-.085.076-.195.046l-1.102-.303c-.56-.153-1.113-.008-1.53.27-.16.107-.327.204-.501.29-.447.222-.85.629-.997 1.189l-.289 1.105c-.029.11-.101.143-.137.146a6.613 6.613 0 01-1.142 0c-.036-.003-.108-.036-.137-.146l-.289-1.105c-.147-.56-.55-.967-.997-1.189a4.02 4.02 0 01-.501-.29c-.417-.278-.97-.423-1.53-.27l-1.102.303c-.11.03-.175-.016-.195-.046a6.587 6.587 0 01-.57-.99c-.032-.07-.014-.151.04-.217l.793-.843c.38-.404.475-.974.374-1.46a6.08 6.08 0 010-1.316c.101-.486.006-1.056-.374-1.46l-.793-.843c-.054-.066-.072-.147-.04-.217.16-.349.351-.68.57-.99.02-.03.085-.076.195-.046l1.102.303c.56.153 1.113.008 1.53-.27.16-.107.327-.204.501-.29.447-.222.85-.629.997-1.189l.289-1.105c.029-.11.101-.143.137-.146zM8 10.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" clipRule="evenodd" />
                  </svg>
                }
              />
            </nav>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-navy-400">
              <div className="w-6 h-6 rounded-full bg-sage-500/20 border border-sage-500/30 flex items-center justify-center">
                <span className="text-sage-600 font-semibold text-xs">
                  {user?.email?.[0]?.toUpperCase() ?? '?'}
                </span>
              </div>
              <span className="text-navy-500">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-navy-400 hover:text-navy-700 px-3 py-1.5 rounded-lg hover:bg-cream-200 transition-all"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                <path d="M2 2.75C2 1.784 2.784 1 3.75 1h4.5a.75.75 0 010 1.5h-4.5a.25.25 0 00-.25.25v10.5c0 .138.112.25.25.25h4.5a.75.75 0 010 1.5h-4.5A1.75 1.75 0 012 13.25V2.75zM10.78 5.22a.75.75 0 011.06 0l3 3a.75.75 0 010 1.06l-3 3a.75.75 0 01-1.06-1.06l1.72-1.72H7a.75.75 0 010-1.5h5.5L10.78 6.28a.75.75 0 010-1.06z" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
