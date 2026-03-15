'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../../components/Sidebar';
import api from '../../../lib/api';
import { Plus, X, Lock } from 'lucide-react';

export default function SecretariatPolls() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });
  const [creating, setCreating] = useState(false);

  const load = () => {
    api.get('/polls').then((r) => setPolls(r.data.polls)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newPoll.question.trim()) return;
    setCreating(true);
    try {
      await api.post('/polls', { question: newPoll.question, options: newPoll.options.filter((o) => o.trim()) });
      load();
      setShowCreate(false);
      setNewPoll({ question: '', options: ['', ''] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = async (id) => {
    await api.patch(`/polls/${id}/close`);
    load();
  };

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Secretariat</p>
            <h1 className="font-display font-bold text-2xl text-neo-text">Manage Polls</h1>
          </div>
          <button onClick={() => setShowCreate(true)} className="neo-btn-primary flex items-center gap-2">
            <Plus size={16} /> Create Poll
          </button>
        </motion.div>

        {loading ? (
          <div className="text-center text-neo-muted py-16 text-sm">Loading...</div>
        ) : (
          <div className="space-y-4">
            {polls.map((poll, i) => {
              const total = poll.options.reduce((s, o) => s + (o.votes?.length || 0), 0);
              return (
                <motion.div key={poll._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="neo-card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-neo-text">{poll.question}</p>
                      <p className="text-xs text-neo-muted font-mono mt-0.5">{total} votes · {poll.isOpen ? '🟢 Open' : '🔴 Closed'}</p>
                    </div>
                    {poll.isOpen && (
                      <button onClick={() => handleClose(poll._id)} className="flex items-center gap-1 text-xs text-neo-muted hover:text-red-400 transition-colors font-mono">
                        <Lock size={12} /> Close
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {poll.options.map((opt, j) => {
                      const count = opt.votes?.length || 0;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      return (
                        <div key={j}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-neo-text">{opt.text}</span>
                            <span className="text-neo-muted font-mono">{pct}% ({count})</span>
                          </div>
                          <div className="h-1.5 bg-neo-surface rounded-full overflow-hidden">
                            <div className="h-full bg-neo-green rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {showCreate && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="neo-card max-w-md w-full shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-neo-text">Create Poll</h3>
                <button onClick={() => setShowCreate(false)}><X size={18} className="text-neo-muted" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Question</label>
                  <input className="neo-input" placeholder="What do you want to ask?" value={newPoll.question}
                    onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Options</label>
                  <div className="space-y-2">
                    {newPoll.options.map((opt, i) => (
                      <div key={i} className="flex gap-2">
                        <input className="neo-input flex-1" placeholder={`Option ${i + 1}`} value={opt}
                          onChange={(e) => { const o = [...newPoll.options]; o[i] = e.target.value; setNewPoll({ ...newPoll, options: o }); }} />
                        {newPoll.options.length > 2 && (
                          <button onClick={() => setNewPoll({ ...newPoll, options: newPoll.options.filter((_, j) => j !== i) })} className="text-neo-muted hover:text-red-400">
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {newPoll.options.length < 6 && (
                    <button onClick={() => setNewPoll({ ...newPoll, options: [...newPoll.options, ''] })} className="text-xs text-neo-green font-mono mt-2 hover:underline">+ Add option</button>
                  )}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowCreate(false)} className="neo-btn-ghost flex-1">Cancel</button>
                <button onClick={handleCreate} disabled={creating} className="neo-btn-primary flex-1">{creating ? 'Creating...' : 'Create'}</button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
