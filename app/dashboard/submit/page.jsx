'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Sidebar from '../../../components/Sidebar';
import api from '../../../lib/api';
import { Upload, CheckCircle, AlertTriangle } from 'lucide-react';

const CATEGORIES = ['Safety', 'Policy', 'Facilities', 'HR', 'Other'];
const DEPARTMENTS = ['Engineering', 'Finance', 'HR', 'Operations', 'Marketing', 'Legal', 'IT', 'Management', 'Other'];
const SEVERITIES = ['Low', 'Medium', 'High'];

export default function SubmitCase() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', category: 'Safety',
    department: 'Engineering', location: '', severity: 'Low', isAnonymous: false,
  });
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append('attachments', f));

      const res = await api.post('/cases', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTrackingId(res.data.case.trackingId);
      setStatus('success');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex min-h-screen bg-neo-bg">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="neo-card max-w-md w-full text-center"
          >
            <div className="w-16 h-16 bg-neo-green/10 border border-neo-green/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-neo-green" />
            </div>
            <h2 className="font-display font-bold text-xl text-neo-text mb-2">Case Submitted</h2>
            <p className="text-neo-muted text-sm mb-4">Your case has been logged and will be assigned shortly.</p>
            <div className="bg-neo-surface border border-neo-border rounded-lg p-4 mb-6">
              <p className="text-xs font-mono text-neo-muted mb-1">Tracking ID</p>
              <p className="font-mono font-bold text-neo-green text-xl">{trackingId}</p>
              <p className="text-xs text-neo-muted mt-1">Save this to track your case</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setStatus('idle'); setForm({ title: '', description: '', category: 'Safety', department: 'Engineering', location: '', severity: 'Low', isAnonymous: false }); setFiles([]); }} className="neo-btn-ghost flex-1">
                Submit Another
              </button>
              <button onClick={() => router.push('/dashboard')} className="neo-btn-primary flex-1">
                Dashboard
              </button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-3xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">New Submission</p>
          <h1 className="font-display font-bold text-2xl text-neo-text">Submit a Case</h1>
          <p className="text-neo-muted text-sm mt-1">All submissions are assigned a unique tracking ID.</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Anonymous toggle */}
          <div className="neo-card flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neo-text">Submit Anonymously</p>
              <p className="text-xs text-neo-muted mt-0.5">Your name will not be associated with this case</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, isAnonymous: !form.isAnonymous })}
              className={`w-12 h-6 rounded-full transition-all relative ${form.isAnonymous ? 'bg-neo-green' : 'bg-neo-border'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.isAnonymous ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Title *</label>
            <input className="neo-input" placeholder="Brief summary of your issue" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Description *</label>
            <textarea className="neo-input min-h-[120px] resize-y" placeholder="Describe the issue in detail..."
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>

          {/* Category + Department */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Category *</label>
              <select className="neo-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Department *</label>
              <select className="neo-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Location + Severity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Location</label>
              <input className="neo-input" placeholder="Building / Floor / Area" value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Severity *</label>
              <div className="flex gap-2">
                {SEVERITIES.map((s) => (
                  <button key={s} type="button"
                    onClick={() => setForm({ ...form, severity: s })}
                    className={`flex-1 py-2 rounded-lg text-xs font-mono border transition-all ${
                      form.severity === s
                        ? s === 'High' ? 'bg-red-500/20 border-red-500/50 text-red-400'
                          : s === 'Medium' ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
                          : 'bg-neo-green/20 border-neo-green/50 text-neo-green'
                        : 'bg-neo-surface border-neo-border text-neo-muted hover:border-neo-border/80'
                    }`}
                  >{s}</button>
                ))}
              </div>
            </div>
          </div>

          {/* File upload */}
          <div>
            <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Attachments</label>
            <label className="neo-surface flex flex-col items-center justify-center p-6 cursor-pointer hover:border-neo-green/30 transition-all rounded-xl">
              <Upload size={20} className="text-neo-muted mb-2" />
              <span className="text-sm text-neo-muted">Drop files or click to upload</span>
              <span className="text-xs text-neo-muted mt-1">PNG, JPG, PDF — max 10MB each</span>
              <input type="file" className="hidden" multiple accept="image/*,application/pdf"
                onChange={(e) => setFiles(Array.from(e.target.files))} />
            </label>
            {files.length > 0 && (
              <div className="mt-2 space-y-1">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-neo-muted">
                    <CheckCircle size={12} className="text-neo-green" />
                    {f.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => router.push('/dashboard')} className="neo-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={status === 'loading'} className="neo-btn-primary flex-1">
              {status === 'loading' ? 'Submitting...' : 'Submit Case'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
