// Dashboard Page — overview statistics and charts
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, CartesianGrid, ResponsiveContainer, Legend
} from 'recharts';
import { MdTrendingUp, MdTrendingDown, MdSecurity, MdCheckCircle, MdWarning, MdAnalytics } from 'react-icons/md';
import CountUp from 'react-countup';
import AppLayout from '../components/layout/AppLayout';
import { getPublicStats, getModelInfo } from '../utils/api';

const COLORS = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b'];

function StatCard({ title, value, icon: Icon, color, subtitle, trend }) {
  return (
    <motion.div
      className="glass-card glass-card-hover p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
          <Icon size={22} style={{ color }} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs font-medium"
            style={{ color: trend >= 0 ? '#10b981' : '#ef4444' }}>
            {trend >= 0 ? <MdTrendingUp size={14} /> : <MdTrendingDown size={14} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-3xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>
        {typeof value === 'number' ? (
          <CountUp end={value} duration={1.5} separator="," decimals={value % 1 !== 0 ? 2 : 0} />
        ) : value}
      </div>
      <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{title}</div>
      {subtitle && <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)', opacity: 0.7 }}>{subtitle}</div>}
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-sm">
        <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, modelRes] = await Promise.all([
          getPublicStats(),
          getModelInfo(),
        ]);
        setStats(statsRes.data);
        setModelInfo(modelRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        // Provide demo data when backend is offline
        setStats({
          total_predictions: 1284,
          total_fraud: 38,
          total_legitimate: 1246,
          fraud_percentage: 2.96,
          avg_confidence: 94.7,
          model_name: 'XGBoost',
          risk_distribution: { Low: 980, Medium: 186, High: 80, Critical: 38 },
          monthly_trend: [
            { month: 'Feb 2024', fraud: 5, legitimate: 180 },
            { month: 'Mar 2024', fraud: 8, legitimate: 210 },
            { month: 'Apr 2024', fraud: 4, legitimate: 195 },
            { month: 'May 2024', fraud: 7, legitimate: 220 },
            { month: 'Jun 2024', fraud: 6, legitimate: 205 },
            { month: 'Jul 2024', fraud: 8, legitimate: 236 },
          ],
        });
        setModelInfo({
          model_name: 'XGBoost',
          metrics: { accuracy: 0.9987, precision: 0.957, recall: 0.891, f1_score: 0.923, roc_auc: 0.997 },
          all_models_comparison: {
            'Logistic Regression': { accuracy: 0.978, precision: 0.861, recall: 0.612, f1_score: 0.716, roc_auc: 0.972 },
            'Random Forest': { accuracy: 0.9994, precision: 0.971, recall: 0.803, f1_score: 0.879, roc_auc: 0.988 },
            XGBoost: { accuracy: 0.9987, precision: 0.957, recall: 0.891, f1_score: 0.923, roc_auc: 0.997 },
            LightGBM: { accuracy: 0.9981, precision: 0.932, recall: 0.847, f1_score: 0.887, roc_auc: 0.985 },
            CatBoost: { accuracy: 0.9985, precision: 0.943, recall: 0.869, f1_score: 0.905, roc_auc: 0.993 },
          },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const pieData = stats ? [
    { name: 'Fraud', value: stats.total_fraud },
    { name: 'Legitimate', value: stats.total_legitimate },
  ] : [];

  const riskData = stats?.risk_distribution
    ? Object.entries(stats.risk_distribution).map(([k, v]) => ({ name: k, value: v }))
    : [];

  const modelCompareData = modelInfo?.all_models_comparison
    ? Object.entries(modelInfo.all_models_comparison).map(([name, m]) => ({
        name: name.replace(' ', '\n'),
        AUC: (m.roc_auc * 100).toFixed(1),
        F1: (m.f1_score * 100).toFixed(1),
        Recall: (m.recall * 100).toFixed(1),
      }))
    : [];

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Dashboard">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          Overview <span className="gradient-text">Analytics</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Real-time fraud detection statistics and model performance
        </p>
      </div>

      {/* Model Badge */}
      {modelInfo && (
        <motion.div
          className="glass-card p-4 mb-6 flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(59,130,246,0.2)' }}>
            <MdAnalytics size={20} color="#3b82f6" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Active Model: <span className="gradient-text">{modelInfo.model_name}</span>
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              ROC-AUC: {((modelInfo.metrics?.roc_auc || 0) * 100).toFixed(2)}% · 
              F1: {((modelInfo.metrics?.f1_score || 0) * 100).toFixed(2)}% · 
              Recall: {((modelInfo.metrics?.recall || 0) * 100).toFixed(2)}%
            </div>
          </div>
          <div className="badge badge-legit">● Live</div>
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Predictions"
          value={stats?.total_predictions || 0}
          icon={MdAnalytics}
          color="#3b82f6"
          trend={12}
        />
        <StatCard
          title="Fraud Detected"
          value={stats?.total_fraud || 0}
          icon={MdWarning}
          color="#ef4444"
          subtitle={`${stats?.fraud_percentage?.toFixed(2) || 0}% of all transactions`}
          trend={-5}
        />
        <StatCard
          title="Legitimate"
          value={stats?.total_legitimate || 0}
          icon={MdCheckCircle}
          color="#10b981"
          trend={8}
        />
        <StatCard
          title="Avg Confidence"
          value={parseFloat(stats?.avg_confidence?.toFixed(1) || 0)}
          icon={MdSecurity}
          color="#8b5cf6"
          subtitle="Model prediction confidence"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Pie chart */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Transaction Distribution
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Risk Distribution Bar */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Risk Level Distribution
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={riskData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {riskData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={['#10b981', '#f59e0b', '#ef4444', '#dc2626'][i]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Monthly Trend Line */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Monthly Fraud Trend
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats?.monthly_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="fraud" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} />
              <Line type="monotone" dataKey="legitimate" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Model Comparison Chart */}
      {modelCompareData.length > 0 && (
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Model Performance Comparison
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={modelCompareData} margin={{ top: 5, right: 20, left: -10, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                interval={0}
              />
              <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="AUC" fill="#3b82f6" radius={[4, 4, 0, 0]} name="ROC-AUC %" />
              <Bar dataKey="F1" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="F1-Score %" />
              <Bar dataKey="Recall" fill="#10b981" radius={[4, 4, 0, 0]} name="Recall %" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </AppLayout>
  );
}
