'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import StatusBadge, { SeverityBadge } from '../../components/StatusBadge';
import api from '../../lib/api';
import { MessageSquare, RefreshCw, X, ChevronRight } from 'lucide-react';

const STATUSES = ['In Progress', 'Pending', 'Resolved'];

export default function CaseManagerQueue() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCase, setActiveCase] = useState(null);
  const [note, setNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/cases').then((res) => setCases(res.data.cases)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCase = async (c) => {
    const res = await api.get(`/cases/${c._id}`);
    setActiveCase(res.data.case);
    setNewStatus(res.data.case.status);
  };

  const handleSave = async () => {
    if (!activeCase) return;
    setSaving(true);
    try {
      if (newStatus !== activeCase.status) {
        await api.patch(`/cases/${activeCase._id}/status`, { status: newStatus });
      }
      if (note.trim()) {
        await api.post(`/cases/${activeCase._id}/notes`, { content: note });
        setNote('');
      }
      load();
      const res = await api.get(`/cases/${activeCase._id}`);
      setActiveCase(res.data.case);
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const urgent = cases.filter((c) => c.severity === 'High' && c.status !== 'Resolved');
  const escalated = cases.filter((c) => c.status === 'Escalated');

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <div className="flex-1 flex overflow-hidden">
        {/* Case list */}
        <div className={`${activeCase ? 'w-80' : 'flex-1'} transition-all border-r border-neo-border overflow-y-auto`}>
          <div className="p-5 border-b border-neo-border">
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Case Manager</p>
            <h1 className="font-display font-bold text-xl text-neo-text">My Queue</h1>
            {escalated.length > 0 && (
              <div className="mt-3 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 flex items-center gap-2">
                <span className="text-red-400 text-xs font-mono">⚡ {escalated.length} escalated case{escalated.length > 1 ? 's' : ''} — urgent</span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center text-neo-muted text-sm">Loading...</div>
          ) : cases.length === 0 ? (
            <div className="p-8 text-center text-neo-muted text-sm">No cases assigned to you.</div>
          ) : (
            <div className="divide-y divide-neo-border">
              {cases.map((c) => (
                <motion.div
                  key={c._id}
                  whileHover={{ x: 2 }}
                  onClick={() => openCase(c)}
                  className={`px-4 py-3.5 cursor-pointer transition-all hover:bg-neo-card/50 ${activeCase?._id === c._id ? 'bg-neo-card border-l-2 border-neo-green' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-neo-green">{c.trackingId}</span>
                    <StatusBadge status={c.status} size="xs" />
                  </div>
                  <p className="text-sm text-neo-text font-medium truncate">{c.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-neo-muted">{c.department}</span>
                    <span className="text-neo-border">·</span>
                    <SeverityBadge severity={c.severity} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Case detail panel */}
        {activeCase && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 overflow-y-auto p-6"
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <span className="text-xs font-mono text-neo-green">{activeCase.trackingId}</span>
                <h2 className="font-display font-bold text-xl text-neo-text mt-1">{activeCase.title}</h2>
                <div className="flex items-center gap-2 mt-2">
                  <StatusBadge status={activeCase.status} />
                  <SeverityBadge severity={activeCase.severity} />
                  <span className="text-xs text-neo-muted font-mono">{activeCase.category} · {activeCase.department}</span>
                </div>
              </div>
              <button onClick={() => setActiveCase(null)} className="text-neo-muted hover:text-neo-text">
                <X size={18} />
              </button>
            </div>

            {/* Description */}
            <div className="neo-card mb-4">
              <p className="text-xs font-mono text-neo-muted mb-2 uppercase tracking-wider">Description</p>
              <p className="text-sm text-neo-text leading-relaxed">{activeCase.description}</p>
              {activeCase.location && (
                <p className="text-xs text-neo-muted mt-2">📍 {activeCase.location}</p>
              )}
            </div>

            {/* Notes history */}
            {activeCase.notes?.length > 0 && (
              <div className="neo-card mb-4">
                <p className="text-xs font-mono text-neo-muted mb-3 uppercase tracking-wider">Activity Log</p>
                <div className="space-y-3">
                  {activeCase.notes.map((n, i) => (
                    <div key={i} className="bg-neo-surface rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono text-neo-green">{n.addedByName || 'System'}</span>
                        <span className="text-xs text-neo-muted">{new Date(n.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-neo-text">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Update panel */}
            <div className="neo-card">
              <p className="text-xs font-mono text-neo-muted mb-4 uppercase tracking-wider">Update Case</p>

              <div className="mb-4">
                <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Update Status</label>
                <div className="flex gap-2 flex-wrap">
                  {STATUSES.map((s) => (
                    <button key={s} type="button"
                      onClick={() => setNewStatus(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${newStatus === s ? 'bg-neo-green/20 border-neo-green/50 text-neo-green' : 'bg-neo-surface border-neo-border text-neo-muted hover:border-neo-border/80'}`}
                    >{s}</button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Add Note / Response</label>
                <textarea
                  className="neo-input min-h-[100px] resize-none"
                  placeholder="Update the staff member or add internal notes..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <button onClick={handleSave} disabled={saving} className="neo-btn-primary w-full">
                {saving ? 'Saving...' : 'Save Update'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
