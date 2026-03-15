'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import Sidebar from '../../components/Sidebar';
import api from '../../lib/api';
import { AlertTriangle, TrendingUp, Activity } from 'lucide-react';

const COLORS = ['#00E57A', '#0EA5E9', '#F59E0B', '#EF4444', '#A78BFA', '#F472B6'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-neo-bg">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <span className="text-neo-muted text-sm font-mono">Loading analytics...</span>
        </main>
      </div>
    );
  }

  const statusData = data.byStatus.map((s) => ({ name: s._id, value: s.count }));
  const categoryData = data.byCategory.map((c) => ({ name: c._id, value: c.count }));
  const deptData = data.openByDepartment.slice(0, 8).map((d) => ({ name: d._id, cases: d.count }));

  return (
    <div className="flex min-h-screen bg-neo-bg">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-mono text-neo-green uppercase tracking-widest mb-1">Analytics</p>
          <h1 className="font-display font-bold text-2xl text-neo-text">Case Intelligence</h1>
          <p className="text-neo-muted text-sm mt-1">Real-time breakdown of all submitted cases.</p>
        </motion.div>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Cases', value: data.summary.total, icon: Activity, color: 'text-neo-text' },
            { label: 'Open Cases', value: data.summary.openCases, icon: TrendingUp, color: 'text-yellow-400' },
            { label: 'Escalated', value: data.summary.escalatedCases, icon: AlertTriangle, color: 'text-red-400' },
            { label: 'Resolved', value: data.summary.resolvedCases, icon: Activity, color: 'text-neo-green' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="neo-card"
            >
              <p className="text-xs font-mono text-neo-muted uppercase tracking-wider mb-1">{s.label}</p>
              <p className={`font-display font-bold text-3xl ${s.color}`}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Hotspot Alerts */}
        {data.hotspots.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 neo-card border-red-500/30 bg-red-500/5"
          >
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={16} className="text-red-400" />
              <h2 className="font-display font-semibold text-red-400">Hotspot Alert</h2>
              <span className="text-xs font-mono text-neo-muted">— Departments with 5+ cases in same category</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.hotspots.map((h, i) => (
                <div key={i} className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-neo-text">{h.department}</p>
                      <p className="text-xs text-neo-muted">{h.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-xl text-red-400">{h.count}</p>
                      <p className="text-xs text-neo-muted">cases</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Dept bar chart */}
          <div className="neo-card">
            <h3 className="font-display font-semibold text-sm text-neo-text mb-4">Open Cases by Department</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={deptData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
                <XAxis dataKey="name" tick={{ fill: '#6B7FA3', fontSize: 11 }} />
                <YAxis tick={{ fill: '#6B7FA3', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#141E33', border: '1px solid #1E2D4A', borderRadius: 8 }}
                  labelStyle={{ color: '#E2EAF4' }}
                  cursor={{ fill: '#1E2D4A' }}
                />
                <Bar dataKey="cases" fill="#00E57A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category pie */}
          <div className="neo-card">
            <h3 className="font-display font-semibold text-sm text-neo-text mb-4">Cases by Category</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#141E33', border: '1px solid #1E2D4A', borderRadius: 8 }}
                  labelStyle={{ color: '#E2EAF4' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#6B7FA3' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status breakdown */}
        <div className="neo-card">
          <h3 className="font-display font-semibold text-sm text-neo-text mb-4">Cases by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6B7FA3', fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#6B7FA3', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#141E33', border: '1px solid #1E2D4A', borderRadius: 8 }}
                cursor={{ fill: '#1E2D4A' }}
              />
              <Bar dataKey="value" fill="#0EA5E9" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  );
}
