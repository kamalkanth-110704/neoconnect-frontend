'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import StatusBadge, { SeverityBadge } from '../../components/StatusBadge';
import api from '../../lib/api';
import { Search, Filter, UserCheck, X, AlertTriangle } from 'lucide-react';

export default function SecretariatInbox() {
  const [cases, setCases] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [assignModal, setAssignModal] = useState(null); // case object
  const [selectedManager, setSelectedManager] = useState('');
  const [assigning, setAssigning] = useState(false);

  const load = () => {
    const params = {};
    if (filterStatus) params.status = filterStatus;
    if (filterCategory) params.category = filterCategory;
    Promise.all([api.get('/cases', { params }), api.get('/users/case-managers')])
      .then(([cRes, mRes]) => {
        setCases(cRes.data.cases);
        setManagers(mRes.data.managers);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus, filterCategory]);

  const handleAssign = async () => {
    if (!selectedManager || !assignModal) return;
    setAssigning(true);
    try {
      await api.patch(`/cases/${assignModal._id}/assign`, { assignedTo: selectedManager });
      load();
      setAssignModal(null);
      setSelectedManager('');
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    } finally {
      setAssigning(false);
    }
  };

  const filtered = cases.filter((c) =>
    !search || c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.trackingId.toLowerCase().includes(search.toLowerCase()) ||
    c.department.toLowerCase().includes(search.toLowerCase())
  );

  const statCounts = {
    total: cases.length,
    new: cases.filter((c) => c.status === 'New').length,
    escalated: cases.filter((c) => c.status === 'Escalated').length,
    open: cases.filter((c) => !['Resolved'].includes(c.status)).length,
  };

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Secretariat</p>
          <h1 className="font-display font-bold text-2xl text-neo-text">Case Inbox</h1>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: statCounts.total, color: 'text-neo-text' },
            { label: 'New', value: statCounts.new, color: 'text-blue-400' },
            { label: 'Open', value: statCounts.open, color: 'text-yellow-400' },
            { label: 'Escalated', value: statCounts.escalated, color: 'text-red-400' },
          ].map((s) => (
            <div key={s.label} className="neo-card">
              <p className="text-xs font-mono text-neo-muted uppercase tracking-wider mb-1">{s.label}</p>
              <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neo-muted" />
            <input className="neo-input pl-9 text-sm" placeholder="Search cases, IDs, departments..." value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="neo-input w-40" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Escalated'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select className="neo-input w-40" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {['Safety', 'Policy', 'Facilities', 'HR', 'Other'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="neo-surface overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_120px_100px_120px_100px] text-xs font-mono text-neo-muted uppercase tracking-wider px-5 py-3 border-b border-neo-border bg-neo-bg/30">
            <span>Tracking ID / Title</span>
            <span>Department</span>
            <span>Category</span>
            <span>Severity</span>
            <span>Status</span>
            <span>Action</span>
          </div>
          {loading ? (
            <div className="p-8 text-center text-neo-muted text-sm">Loading cases...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-neo-muted text-sm">No cases found</div>
          ) : (
            <div className="divide-y divide-neo-border">
              {filtered.map((c) => (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-[1fr_1fr_120px_100px_120px_100px] items-center px-5 py-3.5 hover:bg-neo-card/40 transition-all"
                >
                  <div>
                    <span className="text-xs font-mono text-neo-green block">{c.trackingId}</span>
                    <span className="text-sm text-neo-text font-medium truncate block max-w-[200px]">{c.title}</span>
                    {c.isAnonymous && <span className="text-[10px] font-mono text-neo-muted">ANONYMOUS</span>}
                  </div>
                  <span className="text-sm text-neo-muted">{c.department}</span>
                  <span className="text-sm text-neo-muted">{c.category}</span>
                  <SeverityBadge severity={c.severity} />
                  <StatusBadge status={c.status} />
                  <button
                    onClick={() => setAssignModal(c)}
                    className="flex items-center gap-1 text-xs text-neo-green hover:underline font-mono"
                  >
                    <UserCheck size={12} /> Assign
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Assign Modal */}
        {assignModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="neo-card max-w-md w-full shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-semibold text-neo-text">Assign Case</h3>
                  <p className="text-xs font-mono text-neo-green mt-0.5">{assignModal.trackingId}</p>
                </div>
                <button onClick={() => setAssignModal(null)} className="text-neo-muted hover:text-neo-text">
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm text-neo-muted mb-4 truncate">{assignModal.title}</p>
              <div className="mb-5">
                <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">Select Case Manager</label>
                <select className="neo-input" value={selectedManager} onChange={(e) => setSelectedManager(e.target.value)}>
                  <option value="">Choose a case manager...</option>
                  {managers.map((m) => (
                    <option key={m._id} value={m._id}>{m.name} ({m.department || 'General'})</option>
                  ))}
                </select>
              </div>
              {managers.length === 0 && (
                <div className="flex items-center gap-2 text-yellow-400 text-xs mb-4">
                  <AlertTriangle size={12} /> No case managers found. Create one in Admin.
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setAssignModal(null)} className="neo-btn-ghost flex-1">Cancel</button>
                <button onClick={handleAssign} disabled={!selectedManager || assigning} className="neo-btn-primary flex-1">
                  {assigning ? 'Assigning...' : 'Assign Case'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
