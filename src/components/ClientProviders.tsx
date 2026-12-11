'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/lib/auth-context';
import { ToastProvider } from '@/components/Toast';
import { AppShell } from '@/components/layout/AppShell';
import { NetworkBanner } from '@/components/NetworkBanner';

interface ClientProvidersProps {
  children: React.ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  const pathname = usePathname();

  const isPortalRoute =
    pathname === '/admin' ||
    pathname?.startsWith('/admin/') ||
    pathname === '/org' ||
    pathname?.startsWith('/org/');

  useEffect(() => {
    // Prevent AbortError or background network retry errors from polluting DevTools console
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason?.name === 'AbortError' ||
        event.reason?.message?.includes?.('aborted') ||
        event.reason?.message?.includes?.('Failed to fetch')
      ) {
        event.preventDefault();
      }
    };
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  }, []);

  if (isPortalRoute) {
    return (
      <>
        {children}
        <NetworkBanner />
      </>
    );
  }

  return (
    <AuthProvider>
      <ToastProvider>
        <AppShell>{children}</AppShell>
        <NetworkBanner />
      </ToastProvider>
    </AuthProvider>
  );
}
