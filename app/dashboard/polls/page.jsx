'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Plus, X, CheckCircle } from 'lucide-react';
import Sidebar from '../../../components/Sidebar';
import api from '../../../lib/api';
import { useAuth } from '../../../lib/AuthContext';

export default function PollsPage() {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });
  const [creating, setCreating] = useState(false);
  const [votedPolls, setVotedPolls] = useState({});

  const load = () => {
    api.get('/polls').then((res) => setPolls(res.data.polls)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleVote = async (pollId, optionIndex) => {
    try {
      await api.post(`/polls/${pollId}/vote`, { optionIndex });
      setVotedPolls((prev) => ({ ...prev, [pollId]: true }));
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Vote failed');
    }
  };

  const handleCreate = async () => {
    if (!newPoll.question.trim() || newPoll.options.some((o) => !o.trim())) return;
    setCreating(true);
    try {
      await api.post('/polls', { question: newPoll.question, options: newPoll.options.filter((o) => o.trim()) });
      load();
      setShowCreate(false);
      setNewPoll({ question: '', options: ['', ''] });
    } catch (err) {
      alert(err.response?.data?.message || 'Create failed');
    } finally {
      setCreating(false);
    }
  };

  const hasVoted = (poll) => {
    if (votedPolls[poll._id]) return true;
    return poll.options.some((opt) =>
      opt.votes?.some((v) => (v._id || v) === user?._id)
    );
  };

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-3xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Community</p>
            <h1 className="font-display font-bold text-2xl text-neo-text">Active Polls</h1>
          </div>
          {['secretariat', 'admin'].includes(user?.role) && (
            <button onClick={() => setShowCreate(true)} className="neo-btn-primary flex items-center gap-2">
              <Plus size={16} /> Create Poll
            </button>
          )}
        </motion.div>

        {loading ? (
          <div className="text-center text-neo-muted py-16 text-sm">Loading polls...</div>
        ) : polls.length === 0 ? (
          <div className="text-center text-neo-muted py-16 text-sm">No polls yet.</div>
        ) : (
          <div className="space-y-5">
            {polls.map((poll, pi) => {
              const total = poll.options.reduce((s, o) => s + (o.votes?.length || 0), 0);
              const voted = hasVoted(poll);

              return (
                <motion.div
                  key={poll._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: pi * 0.07 }}
                  className="neo-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-display font-semibold text-neo-text">{poll.question}</p>
                      <p className="text-xs text-neo-muted mt-1 font-mono">{total} vote{total !== 1 ? 's' : ''} · {poll.isOpen ? '🟢 Open' : '🔴 Closed'}</p>
                    </div>
                    {voted && <CheckCircle size={18} className="text-neo-green shrink-0 mt-0.5" />}
                  </div>

                  <div className="space-y-2">
                    {poll.options.map((opt, i) => {
                      const count = opt.votes?.length || 0;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      return (
                        <div key={i}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-neo-text">{opt.text}</span>
                            {voted && <span className="text-xs font-mono text-neo-muted">{pct}% ({count})</span>}
                          </div>
                          {voted ? (
                            <div className="h-2 bg-neo-surface rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
                                className="h-full bg-neo-green rounded-full"
                              />
                            </div>
                          ) : (
                            poll.isOpen && (
                              <button
                                onClick={() => handleVote(poll._id, i)}
                                className="w-full text-left text-sm bg-neo-surface border border-neo-border rounded-lg px-3 py-2 hover:border-neo-green/40 hover:bg-neo-green/5 transition-all text-neo-muted"
                              >
                                {opt.text}
                              </button>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Create Poll Modal */}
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
                  <input className="neo-input" placeholder="What do you want to ask staff?" value={newPoll.question}
                    onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Options</label>
                  <div className="space-y-2">
                    {newPoll.options.map((opt, i) => (
                      <div key={i} className="flex gap-2">
                        <input className="neo-input flex-1" placeholder={`Option ${i + 1}`} value={opt}
                          onChange={(e) => {
                            const opts = [...newPoll.options];
                            opts[i] = e.target.value;
                            setNewPoll({ ...newPoll, options: opts });
                          }} />
                        {newPoll.options.length > 2 && (
                          <button onClick={() => setNewPoll({ ...newPoll, options: newPoll.options.filter((_, j) => j !== i) })}
                            className="text-neo-muted hover:text-red-400 transition-colors">
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {newPoll.options.length < 6 && (
                    <button onClick={() => setNewPoll({ ...newPoll, options: [...newPoll.options, ''] })}
                      className="text-xs text-neo-green font-mono mt-2 hover:underline">
                      + Add option
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowCreate(false)} className="neo-btn-ghost flex-1">Cancel</button>
                <button onClick={handleCreate} disabled={creating} className="neo-btn-primary flex-1">
                  {creating ? 'Creating...' : 'Create Poll'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
