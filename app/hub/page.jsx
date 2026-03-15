'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import api from '../../lib/api';
import { Search, BookOpen, ArrowRight, FileText, ExternalLink } from 'lucide-react';

const TABS = ['All', 'Digest', 'Impact', 'Minutes'];
const typeMap = { Digest: 'digest', Impact: 'impact', Minutes: 'minutes' };

export default function PublicHub() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = {};
    if (tab !== 'All') params.type = typeMap[tab];
    if (search) params.search = search;
    setLoading(true);
    api.get('/hub', { params }).then((res) => setItems(res.data.items)).finally(() => setLoading(false));
  }, [tab, search]);

  const digests = items.filter((i) => i.type === 'digest');
  const impacts = items.filter((i) => i.type === 'impact');
  const minutes = items.filter((i) => i.type === 'minutes');

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Public Hub</p>
          <h1 className="font-display font-bold text-2xl text-neo-text">Transparency Board</h1>
          <p className="text-neo-muted text-sm mt-1">See how your feedback drives real change in the organisation.</p>
        </motion.div>

        {/* Search + Tabs */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <div className="flex gap-1 bg-neo-surface border border-neo-border rounded-lg p-1">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${tab === t ? 'bg-neo-green text-neo-bg' : 'text-neo-muted hover:text-neo-text'}`}
              >{t}</button>
            ))}
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neo-muted" />
            <input
              className="neo-input pl-9 w-56 text-sm"
              placeholder="Search the hub..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center text-neo-muted text-sm py-16">Loading hub content...</div>
        ) : items.length === 0 ? (
          <div className="text-center text-neo-muted text-sm py-16">No content published yet.</div>
        ) : (
          <div className="space-y-10">
            {/* Quarterly Digest */}
            {(tab === 'All' || tab === 'Digest') && digests.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen size={16} className="text-neo-green" />
                  <h2 className="font-display font-semibold text-neo-text">Quarterly Digest</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {digests.map((item, i) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="neo-card hover:border-neo-green/30 transition-all"
                    >
                      {item.quarter && (
                        <span className="text-xs font-mono text-neo-green bg-neo-green/10 px-2 py-0.5 rounded-full mb-3 inline-block">
                          {item.quarter}
                        </span>
                      )}
                      <h3 className="font-display font-semibold text-neo-text mb-2">{item.title}</h3>
                      <p className="text-sm text-neo-muted leading-relaxed line-clamp-3">{item.content}</p>
                      <p className="text-xs text-neo-muted mt-3">{new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Impact Tracking */}
            {(tab === 'All' || tab === 'Impact') && impacts.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <ArrowRight size={16} className="text-blue-400" />
                  <h2 className="font-display font-semibold text-neo-text">Impact Tracking</h2>
                  <span className="text-xs text-neo-muted">What changed because of your feedback</span>
                </div>
                <div className="neo-surface overflow-hidden">
                  <div className="grid grid-cols-3 text-xs font-mono text-neo-muted uppercase tracking-wider px-5 py-3 border-b border-neo-border bg-neo-bg/30">
                    <span>What Was Raised</span>
                    <span>Action Taken</span>
                    <span>What Changed</span>
                  </div>
                  {impacts.map((item, i) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="grid grid-cols-3 gap-4 px-5 py-4 border-b border-neo-border hover:bg-neo-card/40 transition-all last:border-0"
                    >
                      <p className="text-sm text-neo-text">{item.whatWasRaised}</p>
                      <p className="text-sm text-neo-muted">{item.actionTaken}</p>
                      <p className="text-sm text-neo-green">{item.whatChanged}</p>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Minutes Archive */}
            {(tab === 'All' || tab === 'Minutes') && minutes.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={16} className="text-yellow-400" />
                  <h2 className="font-display font-semibold text-neo-text">Minutes Archive</h2>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {minutes.map((item, i) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="neo-card flex items-center justify-between hover:border-neo-green/30 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-yellow-400/10 border border-yellow-400/20 rounded-lg flex items-center justify-center">
                          <FileText size={16} className="text-yellow-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-neo-text">{item.title}</p>
                          <p className="text-xs text-neo-muted">{new Date(item.createdAt).toLocaleDateString('en-GB')}</p>
                        </div>
                      </div>
                      {item.attachment && (
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/hub/${item.attachment.filename}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs text-neo-green hover:underline font-mono"
                        >
                          <ExternalLink size={12} /> View PDF
                        </a>
                      )}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
