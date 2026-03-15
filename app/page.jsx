'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/AuthContext';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    const routes = {
      staff: '/dashboard',
      secretariat: '/secretariat',
      case_manager: '/casemanager',
      admin: '/admin',
    };
    router.replace(routes[user.role] || '/dashboard');
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neo-bg">
      <div className="flex items-center gap-3">
        <div className="status-dot animate-pulse" />
        <span className="font-mono text-neo-muted text-sm">Initialising NeoConnect...</span>
      </div>
    </div>
  );
}
