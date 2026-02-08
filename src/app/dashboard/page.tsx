"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { AppLogo } from '@/components/icons';

export default function DashboardRedirect() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until auth status is determined
    if (user === undefined) {
      return;
    }

    if (user) {
      switch (user.role) {
        case 'admin':
          router.replace('/dashboard/admin');
          break;
        case 'hod':
        case 'employee':
          router.replace('/dashboard/department');
          break;
        case 'citizen':
          router.replace('/dashboard/citizen');
          break;
        default:
          router.replace('/'); // Fallback to login
      }
    } else {
      // If auth has loaded and there's no user, redirect to login
      router.replace('/');
    }
  }, [user, router]);

  // Loading state while checking auth and redirecting
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center space-y-4 bg-background">
      <AppLogo className="h-12 w-12 animate-pulse text-primary" />
      <p className="text-muted-foreground">Securing your session...</p>
    </div>
  );
}
