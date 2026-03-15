'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Sidebar from '../../components/Sidebar';
import StatusBadge, { SeverityBadge } from '../../components/StatusBadge';
import { useAuth } from '../../lib/AuthContext';
import api from '../../lib/api';
import { PlusCircle, Search, FileText, Globe, ClipboardList } from 'lucide-react';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/cases'), api.get('/polls')])
      .then(([cRes, pRes]) => {
        setCases(cRes.data.cases);
        setPolls(pRes.data.polls.filter((p) => p.isOpen));
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Cases Submitted', value: cases.length, color: 'text-blue-400' },
    { label: 'Open Cases', value: cases.filter((c) => !['Resolved'].includes(c.status)).length, color: 'text-yellow-400' },
    { label: 'Resolved', value: cases.filter((c) => c.status === 'Resolved').length, color: 'text-neo-green' },
    { label: 'Active Polls', value: polls.length, color: 'text-purple-400' },
  ];

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">
            Staff Portal
          </p>
          <h1 className="font-display font-bold text-2xl text-neo-text">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-neo-muted text-sm mt-1">
            Raise issues, track your cases, and stay informed.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="neo-card"
            >
              <p className="text-xs text-neo-muted font-mono uppercase tracking-wider mb-2">{s.label}</p>
              <p className={`font-display font-bold text-3xl ${s.color}`}>{loading ? '—' : s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { href: '/dashboard/submit', icon: PlusCircle, label: 'Submit a Case', desc: 'Report an issue or give feedback', color: 'neo-green' },
            { href: '/hub', icon: Globe, label: 'Public Hub', desc: 'See what\'s changed at the company', color: 'blue-400' },
            { href: '/dashboard/polls', icon: ClipboardList, label: 'Vote in Polls', desc: `${polls.length} active poll${polls.length !== 1 ? 's' : ''} waiting`, color: 'purple-400' },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ y: -2 }}
                className="neo-card hover:border-neo-green/30 cursor-pointer transition-all group"
              >
                <div className={`w-10 h-10 rounded-lg bg-neo-surface flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <item.icon size={20} className={`text-${item.color}`} />
                </div>
                <p className="font-display font-semibold text-sm text-neo-text">{item.label}</p>
                <p className="text-xs text-neo-muted mt-1">{item.desc}</p>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Recent cases */}
        <div className="neo-surface">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neo-border">
            <h2 className="font-display font-semibold text-sm text-neo-text">My Recent Cases</h2>
            <Link href="/dashboard/cases" className="text-xs text-neo-green hover:underline font-mono">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-8 text-center text-neo-muted text-sm">Loading...</div>
          ) : cases.length === 0 ? (
            <div className="p-8 text-center">
              <FileText size={32} className="text-neo-muted mx-auto mb-3 opacity-40" />
              <p className="text-neo-muted text-sm">No cases submitted yet.</p>
              <Link href="/dashboard/submit">
                <button className="neo-btn-primary mt-4 text-xs px-4 py-2">Submit First Case</button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-neo-border">
              {cases.slice(0, 5).map((c) => (
                <div key={c._id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-neo-card/50 transition-all">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono text-neo-green">{c.trackingId}</span>
                      {c.isAnonymous && (
                        <span className="text-[10px] font-mono text-neo-muted border border-neo-border px-1.5 py-0.5 rounded">ANON</span>
                      )}
                    </div>
                    <p className="text-sm text-neo-text font-medium truncate">{c.title}</p>
                    <p className="text-xs text-neo-muted">{c.category} · {c.department}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <SeverityBadge severity={c.severity} />
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
