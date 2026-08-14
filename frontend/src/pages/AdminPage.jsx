// Admin Page — JWT-protected admin panel with stats and controls
import { useState } from 'react';
import { motion } from 'framer-motion';
import { MdLock, MdAdminPanelSettings, MdRefresh, MdDownload, MdTrendingUp, MdWarning } from 'react-icons/md';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { getAdminStats, triggerTraining, getTrainingStatus } from '../utils/api';

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(username, password);
      toast.success('Welcome, Admin!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <div className="animated-bg" />
      <motion.div
        className="glass-card p-10 w-full max-w-md text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
          <MdLock size={32} color="white" />
        </div>
        <h1 className="text-2xl font-black mb-2" style={{ color: 'var(--text-primary)' }}>Admin Login</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Default credentials: <strong>admin</strong> / <strong>admin123</strong>
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Username</label>
            <input
              type="text"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
            ) : 'Sign In'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminPage() {
  const { isAuthenticated, isAdmin, login } = useAuth();
  const [stats, setStats] = useState(null);
  const [training, setTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);

  const loadStats = async () => {
    try {
      const res = await getAdminStats();
      setStats(res.data);
    } catch {
      toast.error('Failed to load admin stats');
    }
  };

  const handleTrain = async () => {
    if (!window.confirm('Start model retraining? This may take several minutes.')) return;
    setTraining(true);
    try {
      await triggerTraining();
      toast.success('Training started! Check status below.');
      // Poll status
      const poll = setInterval(async () => {
        try {
          const res = await getTrainingStatus();
          setTrainingStatus(res.data);
          if (!res.data.is_training) {
            clearInterval(poll);
            setTraining(false);
            toast.success('Training complete!');
            loadStats();
          }
        } catch {
          clearInterval(poll);
          setTraining(false);
        }
      }, 5000);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Training failed to start');
      setTraining(false);
    }
  };

  if (!isAuthenticated || !isAdmin) {
    return <LoginForm onLogin={login} />;
  }

  return (
    <AppLayout title="Admin Dashboard">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Admin <span className="gradient-text">Control Panel</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>Manage models, datasets, and system settings</p>
          </div>
          <button onClick={loadStats} className="btn-ghost flex items-center gap-2 px-4 py-2 text-sm">
            <MdRefresh size={16} /> Load Stats
          </button>
        </div>

        {/* Admin Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <motion.button
            className="glass-card p-6 text-left cursor-pointer"
            style={{ border: '1px solid rgba(59,130,246,0.3)' }}
            onClick={handleTrain}
            disabled={training}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: 'rgba(59,130,246,0.2)' }}>
              {training ? (
                <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <MdTrendingUp size={20} color="#3b82f6" />
              )}
            </div>
            <div className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              {training ? 'Training...' : 'Retrain Model'}
            </div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Trigger ML model retraining pipeline
            </div>
          </motion.button>

          <motion.a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-6 text-left cursor-pointer block"
            style={{ border: '1px solid rgba(139,92,246,0.3)' }}
            whileHover={{ y: -3 }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: 'rgba(139,92,246,0.2)' }}>
              <MdAdminPanelSettings size={20} color="#8b5cf6" />
            </div>
            <div className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>API Documentation</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>View FastAPI Swagger UI</div>
          </motion.a>

          <motion.a
            href="http://localhost:8000/history/export/pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-6 text-left cursor-pointer block"
            style={{ border: '1px solid rgba(16,185,129,0.3)' }}
            whileHover={{ y: -3 }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: 'rgba(16,185,129,0.2)' }}>
              <MdDownload size={20} color="#10b981" />
            </div>
            <div className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Download Report</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Export full PDF report</div>
          </motion.a>
        </div>

        {/* Training Status */}
        {trainingStatus && (
          <motion.div
            className="glass-card p-4 mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ border: trainingStatus.is_training ? '1px solid rgba(245,158,11,0.4)' : '1px solid rgba(16,185,129,0.4)' }}
          >
            <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Training Status</h3>
            <div className="flex items-center gap-2">
              {trainingStatus.is_training && (
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
              )}
              <span className="text-sm" style={{ color: trainingStatus.is_training ? '#f59e0b' : '#10b981' }}>
                {trainingStatus.is_training ? 'Training in progress...' : 'Idle'}
              </span>
            </div>
            {trainingStatus.error && (
              <p className="text-sm mt-2" style={{ color: '#ef4444' }}>
                Error: {trainingStatus.error}
              </p>
            )}
            {trainingStatus.last_result?.success && (
              <p className="text-sm mt-2" style={{ color: '#10b981' }}>
                Last training completed in {trainingStatus.last_result.training_time_seconds}s
              </p>
            )}
          </motion.div>
        )}

        {/* Stats */}
        {stats && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>System Statistics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              {[
                { label: 'Total', value: stats.total_predictions, color: '#3b82f6' },
                { label: 'Fraud', value: stats.total_fraud, color: '#ef4444' },
                { label: 'Legitimate', value: stats.total_legitimate, color: '#10b981' },
                { label: 'Fraud %', value: `${stats.fraud_percentage}%`, color: '#f59e0b' },
                { label: 'Today', value: stats.predictions_today, color: '#8b5cf6' },
                { label: 'Avg Conf', value: `${stats.avg_confidence}%`, color: '#06b6d4' },
              ].map((s, i) => (
                <div key={i} className="glass-card p-4 text-center">
                  <div className="text-xl font-black" style={{ color: s.color }}>{s.value.toLocaleString?.() ?? s.value}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Monthly table */}
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-glass)' }}>
                <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Monthly Breakdown</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Fraud</th>
                    <th>Legitimate</th>
                    <th>Total</th>
                    <th>Fraud Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.monthly_trend || []).map((m, i) => {
                    const total = m.fraud + m.legitimate;
                    return (
                      <tr key={i}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.month}</td>
                        <td style={{ color: '#ef4444' }}>{m.fraud}</td>
                        <td style={{ color: '#10b981' }}>{m.legitimate}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{total}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>
                          {total > 0 ? ((m.fraud / total) * 100).toFixed(2) : 0}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {!stats && (
          <div className="glass-card p-16 text-center">
            <MdWarning size={40} className="mx-auto mb-4" style={{ color: 'var(--text-secondary)', opacity: 0.5 }} />
            <p style={{ color: 'var(--text-secondary)' }}>Click "Load Stats" to view admin statistics</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
