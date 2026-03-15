'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '../lib/AuthContext';
import {
  LayoutDashboard, FileText, BarChart2, Globe, Users,
  LogOut, ClipboardList, ChevronRight, Bell
} from 'lucide-react';

const navByRole = {
  staff: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Cases', href: '/dashboard/cases', icon: FileText },
    { label: 'Public Hub', href: '/hub', icon: Globe },
  ],
  secretariat: [
    { label: 'Inbox', href: '/secretariat', icon: LayoutDashboard },
    { label: 'All Cases', href: '/secretariat/cases', icon: FileText },
    { label: 'Polls', href: '/secretariat/polls', icon: ClipboardList },
    { label: 'Hub', href: '/secretariat/hub', icon: Globe },
    { label: 'Analytics', href: '/analytics', icon: BarChart2 },
  ],
  case_manager: [
    { label: 'My Queue', href: '/casemanager', icon: LayoutDashboard },
    { label: 'Cases', href: '/casemanager/cases', icon: FileText },
    { label: 'Public Hub', href: '/hub', icon: Globe },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'All Cases', href: '/admin/cases', icon: FileText },
    { label: 'Analytics', href: '/analytics', icon: BarChart2 },
  ],
};

const roleColors = {
  staff: 'text-blue-400',
  secretariat: 'text-purple-400',
  case_manager: 'text-yellow-400',
  admin: 'text-neo-green',
};

const roleLabels = {
  staff: 'Staff',
  secretariat: 'Secretariat',
  case_manager: 'Case Manager',
  admin: 'Admin (IT)',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;
  const navItems = navByRole[user.role] || [];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="w-60 min-h-screen bg-neo-surface border-r border-neo-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-neo-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-neo-green rounded-md flex items-center justify-center">
            <span className="font-display font-bold text-neo-bg text-xs">N</span>
          </div>
          <span className="font-display font-bold text-base text-neo-text tracking-tight">
            Neo<span className="text-neo-green">Connect</span>
          </span>
        </div>
      </div>

      {/* User badge */}
      <div className="px-4 py-4 border-b border-neo-border">
        <div className="bg-neo-bg rounded-lg px-3 py-2.5">
          <p className="text-xs text-neo-text font-medium truncate">{user.name}</p>
          <p className={`text-xs font-mono mt-0.5 ${roleColors[user.role]}`}>
            {roleLabels[user.role]}
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer ${
                  active
                    ? 'bg-neo-green/10 text-neo-green border border-neo-green/20'
                    : 'text-neo-muted hover:text-neo-text hover:bg-neo-card'
                }`}
              >
                <Icon size={16} />
                <span className="font-medium">{item.label}</span>
                {active && <ChevronRight size={12} className="ml-auto" />}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-neo-border space-y-1">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neo-muted hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}