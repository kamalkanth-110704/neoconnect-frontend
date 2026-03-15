'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Sidebar from '../../../components/Sidebar';
import StatusBadge, { SeverityBadge } from '../../../components/StatusBadge';
import api from '../../../lib/api';
import { PlusCircle, Search, FileText } from 'lucide-react';

export default function MyCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const params = {};
    if (filterStatus) params.status = filterStatus;
    api.get('/cases', { params }).then((r) => setCases(r.data.cases)).finally(() => setLoading(false));
  }, [filterStatus]);

  const filtered = cases.filter((c) =>
    !search ||
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.trackingId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">My Submissions</p>
            <h1 className="font-display font-bold text-2xl text-neo-text">My Cases</h1>
          </div>
          <Link href="/dashboard/submit">
            <button className="neo-btn-primary flex items-center gap-2">
              <PlusCircle size={16} /> New Case
            </button>
          </Link>
        </motion.div>

        <div className="flex gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neo-muted" />
            <input className="neo-input pl-9 text-sm" placeholder="Search by title or ID..." value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="neo-input w-40" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Escalated'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="neo-surface overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-neo-muted text-sm">Loading cases...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center">
              <FileText size={32} className="text-neo-muted mx-auto mb-3 opacity-40" />
              <p className="text-neo-muted text-sm">No cases found.</p>
            </div>
          ) : (
            <div className="divide-y divide-neo-border">
              {filtered.map((c, i) => (
                <motion.div key={c._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="px-5 py-4 hover:bg-neo-card/40 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-neo-green">{c.trackingId}</span>
                        {c.isAnonymous && <span className="text-[10px] font-mono text-neo-muted border border-neo-border px-1.5 py-0.5 rounded">ANON</span>}
                      </div>
                      <p className="text-sm font-medium text-neo-text truncate">{c.title}</p>
                      <p className="text-xs text-neo-muted mt-0.5">{c.category} · {c.department} {c.location && `· ${c.location}`}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <SeverityBadge severity={c.severity} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                  {c.notes?.length > 0 && (
                    <div className="mt-3 bg-neo-surface rounded-lg px-3 py-2">
                      <p className="text-xs font-mono text-neo-green mb-0.5">Latest update</p>
                      <p className="text-xs text-neo-text">{c.notes[c.notes.length - 1].content}</p>
                    </div>
                  )}
                  <p className="text-xs text-neo-muted mt-2">{new Date(c.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
