'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../../components/Sidebar';
import api from '../../../lib/api';
import { Plus, X, Trash2, Upload } from 'lucide-react';

const TYPES = ['digest', 'impact', 'minutes'];

export default function SecretariatHub() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'digest', title: '', content: '', quarter: '', whatWasRaised: '', actionTaken: '', whatChanged: '', tags: '' });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get('/hub').then((r) => setItems(r.data.items)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (file) fd.append('attachment', file);
      await api.post('/hub', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      load();
      setShowForm(false);
      setForm({ type: 'digest', title: '', content: '', quarter: '', whatWasRaised: '', actionTaken: '', whatChanged: '', tags: '' });
      setFile(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this entry?')) return;
    await api.delete(`/hub/${id}`);
    load();
  };

  const typeColor = { digest: 'text-neo-green', impact: 'text-blue-400', minutes: 'text-yellow-400' };
  const typeBg = { digest: 'bg-neo-green/10 border-neo-green/20', impact: 'bg-blue-500/10 border-blue-500/20', minutes: 'bg-yellow-500/10 border-yellow-500/20' };

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Secretariat</p>
            <h1 className="font-display font-bold text-2xl text-neo-text">Manage Hub</h1>
          </div>
          <button onClick={() => setShowForm(true)} className="neo-btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Entry
          </button>
        </motion.div>

        {loading ? (
          <div className="text-center text-neo-muted py-16 text-sm">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-center text-neo-muted py-16 text-sm">No hub entries yet. Add your first one.</div>
        ) : (
          <div className="space-y-3">
            {items.map((item, i) => (
              <motion.div key={item._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="neo-card flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className={`neo-badge ${typeBg[item.type]} ${typeColor[item.type]} text-xs capitalize`}>{item.type}</span>
                  <div>
                    <p className="text-sm font-medium text-neo-text">{item.title}</p>
                    <p className="text-xs text-neo-muted">{new Date(item.createdAt).toLocaleDateString('en-GB')}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(item._id)} className="text-neo-muted hover:text-red-400 transition-colors p-1">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="neo-card max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-neo-text">Add Hub Entry</h3>
                <button onClick={() => setShowForm(false)}><X size={18} className="text-neo-muted" /></button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Type</label>
                  <div className="flex gap-2">
                    {TYPES.map((t) => (
                      <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                        className={`flex-1 py-2 rounded-lg text-xs font-mono border capitalize transition-all ${form.type === t ? 'bg-neo-green/20 border-neo-green/50 text-neo-green' : 'bg-neo-surface border-neo-border text-neo-muted'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Title *</label>
                  <input className="neo-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Entry title" />
                </div>

                {form.type === 'digest' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Quarter</label>
                      <input className="neo-input" value={form.quarter} onChange={(e) => setForm({ ...form, quarter: e.target.value })} placeholder="e.g. Q1 2025" />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Content</label>
                      <textarea className="neo-input min-h-[100px] resize-y" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Summary of resolved cases..." />
                    </div>
                  </>
                )}

                {form.type === 'impact' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">What Was Raised</label>
                      <input className="neo-input" value={form.whatWasRaised} onChange={(e) => setForm({ ...form, whatWasRaised: e.target.value })} placeholder="Issue raised by staff" />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Action Taken</label>
                      <input className="neo-input" value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} placeholder="What management did" />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">What Changed</label>
                      <input className="neo-input" value={form.whatChanged} onChange={(e) => setForm({ ...form, whatChanged: e.target.value })} placeholder="The outcome" />
                    </div>
                  </>
                )}

                {form.type === 'minutes' && (
                  <div>
                    <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">PDF Attachment</label>
                    <label className="neo-surface flex items-center gap-3 px-4 py-3 cursor-pointer hover:border-neo-green/30 transition-all rounded-xl">
                      <Upload size={16} className="text-neo-muted" />
                      <span className="text-sm text-neo-muted">{file ? file.name : 'Click to upload PDF'}</span>
                      <input type="file" className="hidden" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Tags (comma-separated)</label>
                  <input className="neo-input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="safety, policy, q1" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="neo-btn-ghost flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="neo-btn-primary flex-1">{saving ? 'Saving...' : 'Publish Entry'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
