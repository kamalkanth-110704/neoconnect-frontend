'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '../../lib/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const roleRoutes = {
    staff: '/dashboard',
    secretariat: '/secretariat',
    case_manager: '/casemanager',
    admin: '/admin',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      router.push(roleRoutes[user.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glowing orb */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-neo-green/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-neo-green rounded-lg flex items-center justify-center">
              <span className="font-display font-bold text-neo-bg text-sm">N</span>
            </div>
            <span className="font-display font-bold text-2xl text-neo-text tracking-tight">
              Neo<span className="text-neo-green">Connect</span>
            </span>
          </div>
          <p className="text-neo-muted text-sm">Staff Feedback & Case Management</p>
        </div>

        {/* Card */}
        <div className="neo-card border-neo-border/70 shadow-2xl shadow-black/40">
          <h1 className="font-display font-semibold text-lg mb-6 text-neo-text">
            Sign in to your workspace
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">
                Email address
              </label>
              <input
                type="email"
                className="neo-input"
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-neo-muted mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                className="neo-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="neo-btn-primary w-full mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-neo-border">
            <p className="text-xs font-mono text-neo-muted mb-3 uppercase tracking-wider">Demo accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Staff', email: 'staff@demo.com', name: 'Venkata Ramana' },
                { label: 'Secretariat', email: 'sec@demo.com', name: 'Lakshmi Prasanna' },
                { label: 'Case Manager', email: 'cm@demo.com', name: 'Srinivas Rao' },
                { label: 'Admin', email: 'admin@demo.com', name: 'Kamalkanth' },
              ].map((d) => (
                <button
                  key={d.label}
                  onClick={() => setForm({ email: d.email, password: 'demo1234' })}
                  className="text-left px-3 py-2 bg-neo-surface border border-neo-border rounded-lg hover:border-neo-green/40 transition-all"
                >
                  <div className="text-xs font-mono text-neo-green">{d.label}</div>
                  <div className="text-xs text-neo-muted truncate">{d.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-neo-muted mt-6">
          NeoStats — Internal Platform · Confidential
        </p>
      </motion.div>
    </div>
  );
}