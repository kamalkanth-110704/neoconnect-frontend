'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../../components/Sidebar';
import api from '../../lib/api';
import { Users, ShieldCheck, UserX, UserCheck, Search } from 'lucide-react';

const ROLES = ['staff', 'secretariat', 'case_manager', 'admin'];
const roleColors = {
  staff: 'text-blue-400', secretariat: 'text-purple-400',
  case_manager: 'text-yellow-400', admin: 'text-neo-green',
};
const roleLabels = {
  staff: 'Staff', secretariat: 'Secretariat',
  case_manager: 'Case Manager', admin: 'Admin',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState('');

  const load = () => {
    api.get('/users').then((res) => setUsers(res.data.users)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const updateUser = async (id, data) => {
    setUpdating(id);
    try {
      await api.patch(`/users/${id}`, data);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating('');
    }
  };

  const filtered = users.filter((u) =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Admin</p>
            <h1 className="font-display font-bold text-2xl text-neo-text">User Management</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neo-muted" />
              <input className="neo-input pl-9 w-56 text-sm" placeholder="Search users..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 text-xs text-neo-muted font-mono">
              <Users size={14} />
              {users.length} users
            </div>
          </div>
        </motion.div>

        <div className="neo-surface overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_160px_120px_100px] text-xs font-mono text-neo-muted uppercase tracking-wider px-5 py-3 border-b border-neo-border bg-neo-bg/30">
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-neo-muted text-sm">Loading users...</div>
          ) : (
            <div className="divide-y divide-neo-border">
              {filtered.map((u) => (
                <motion.div
                  key={u._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-[1fr_1fr_160px_120px_100px] items-center px-5 py-3.5 hover:bg-neo-card/40 transition-all"
                >
                  <div>
                    <p className="text-sm text-neo-text font-medium">{u.name}</p>
                    {u.department && <p className="text-xs text-neo-muted">{u.department}</p>}
                  </div>
                  <p className="text-sm text-neo-muted font-mono text-xs truncate">{u.email}</p>

                  <select
                    className="neo-input py-1.5 text-xs"
                    value={u.role}
                    disabled={updating === u._id}
                    onChange={(e) => updateUser(u._id, { role: e.target.value })}
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
                  </select>

                  <span className={`text-xs font-mono ${u.isActive ? 'text-neo-green' : 'text-red-400'}`}>
                    {u.isActive ? '● Active' : '○ Inactive'}
                  </span>

                  <button
                    onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                    disabled={updating === u._id}
                    className={`flex items-center gap-1 text-xs font-mono transition-colors ${u.isActive ? 'text-neo-muted hover:text-red-400' : 'text-neo-muted hover:text-neo-green'}`}
                  >
                    {u.isActive ? <><UserX size={12} /> Deactivate</> : <><UserCheck size={12} /> Activate</>}
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
