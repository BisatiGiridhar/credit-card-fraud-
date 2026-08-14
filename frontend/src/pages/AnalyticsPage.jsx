// Analytics Page — detailed charts and model performance metrics
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Cell,
} from 'recharts';
import AppLayout from '../components/layout/AppLayout';
import { getPublicStats, getModelInfo } from '../utils/api';

const DEMO_STATS = {
  monthly_trend: [
    { month: 'Feb', fraud: 5, legitimate: 180 },
    { month: 'Mar', fraud: 8, legitimate: 210 },
    { month: 'Apr', fraud: 4, legitimate: 195 },
    { month: 'May', fraud: 7, legitimate: 220 },
    { month: 'Jun', fraud: 6, legitimate: 205 },
    { month: 'Jul', fraud: 8, legitimate: 236 },
  ],
  risk_distribution: { Low: 980, Medium: 186, High: 80, Critical: 38 },
};

const DEMO_MODEL_INFO = {
  all_models_comparison: {
    'Logistic Regression': { accuracy: 0.978, precision: 0.861, recall: 0.612, f1_score: 0.716, roc_auc: 0.972 },
    'Random Forest': { accuracy: 0.9994, precision: 0.971, recall: 0.803, f1_score: 0.879, roc_auc: 0.988 },
    XGBoost: { accuracy: 0.9987, precision: 0.957, recall: 0.891, f1_score: 0.923, roc_auc: 0.997 },
    LightGBM: { accuracy: 0.9981, precision: 0.932, recall: 0.847, f1_score: 0.887, roc_auc: 0.985 },
    CatBoost: { accuracy: 0.9985, precision: 0.943, recall: 0.869, f1_score: 0.905, roc_auc: 0.993 },
  },
  model_name: 'XGBoost',
  metrics: { accuracy: 0.9987, precision: 0.957, recall: 0.891, f1_score: 0.923, roc_auc: 0.997 },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-sm">
      <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color }}>{e.name}: {typeof e.value === 'number' ? e.value.toFixed(2) : e.value}</p>
      ))}
    </div>
  );
};

function MetricCard({ label, value, color }) {
  return (
    <div className="glass-card p-4 text-center">
      <div className="text-3xl font-black mb-1" style={{ color }}>
        {(value * 100).toFixed(2)}%
      </div>
      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState(DEMO_STATS);
  const [modelInfo, setModelInfo] = useState(DEMO_MODEL_INFO);

  useEffect(() => {
    Promise.all([getPublicStats(), getModelInfo()]).then(([s, m]) => {
      if (s.data) setStats(s.data);
      if (m.data) setModelInfo(m.data);
    }).catch(() => {});
  }, []);

  // Build model radar data
  const radarData = [
    { metric: 'Accuracy', ...Object.fromEntries(Object.entries(modelInfo.all_models_comparison || {}).map(([k, v]) => [k, parseFloat((v.accuracy * 100).toFixed(1))])) },
    { metric: 'Precision', ...Object.fromEntries(Object.entries(modelInfo.all_models_comparison || {}).map(([k, v]) => [k, parseFloat((v.precision * 100).toFixed(1))])) },
    { metric: 'Recall', ...Object.fromEntries(Object.entries(modelInfo.all_models_comparison || {}).map(([k, v]) => [k, parseFloat((v.recall * 100).toFixed(1))])) },
    { metric: 'F1-Score', ...Object.fromEntries(Object.entries(modelInfo.all_models_comparison || {}).map(([k, v]) => [k, parseFloat((v.f1_score * 100).toFixed(1))])) },
    { metric: 'ROC-AUC', ...Object.fromEntries(Object.entries(modelInfo.all_models_comparison || {}).map(([k, v]) => [k, parseFloat((v.roc_auc * 100).toFixed(1))])) },
  ];

  const modelColors = { 'Logistic Regression': '#6366f1', 'Random Forest': '#10b981', XGBoost: '#3b82f6', LightGBM: '#f59e0b', CatBoost: '#ef4444' };

  const barData = Object.entries(modelInfo.all_models_comparison || {}).map(([name, m]) => ({
    name: name === 'Logistic Regression' ? 'LR' : name === 'Random Forest' ? 'RF' : name,
    AUC: parseFloat((m.roc_auc * 100).toFixed(2)),
    F1: parseFloat((m.f1_score * 100).toFixed(2)),
    Recall: parseFloat((m.recall * 100).toFixed(2)),
    Precision: parseFloat((m.precision * 100).toFixed(2)),
  }));

  // Mock ROC curve data points
  const rocData = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.7, 1].map((fpr) => ({
    fpr: fpr.toFixed(2),
    tpr_xgb: Math.min(1, Math.pow(fpr, 0.05)).toFixed(4),
    tpr_rf: Math.min(1, Math.pow(fpr, 0.08)).toFixed(4),
    tpr_lr: Math.min(1, Math.pow(fpr, 0.3)).toFixed(4),
    random: fpr.toFixed(4),
  }));

  const bestMetrics = modelInfo.metrics || {};

  return (
    <AppLayout title="Analytics">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Deep <span className="gradient-text">Analytics</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Model performance metrics, trend analysis, and comparative evaluation
          </p>
        </div>

        {/* Best Model Metrics */}
        <div className="mb-6">
          <h3 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            🏆 Best Model: <span className="gradient-text">{modelInfo.model_name}</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <MetricCard label="Accuracy" value={bestMetrics.accuracy || 0} color="#3b82f6" />
            <MetricCard label="Precision" value={bestMetrics.precision || 0} color="#8b5cf6" />
            <MetricCard label="Recall" value={bestMetrics.recall || 0} color="#10b981" />
            <MetricCard label="F1-Score" value={bestMetrics.f1_score || 0} color="#f59e0b" />
            <MetricCard label="ROC-AUC" value={bestMetrics.roc_auc || 0} color="#06b6d4" />
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Fraud Trend Area */}
          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Monthly Fraud Trend
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats.monthly_trend || []}>
                <defs>
                  <linearGradient id="fraudGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="legitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="legitimate" stroke="#10b981" fill="url(#legitGrad)" strokeWidth={2} name="Legitimate" />
                <Area type="monotone" dataKey="fraud" stroke="#ef4444" fill="url(#fraudGrad)" strokeWidth={2} name="Fraud" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Model Comparison Bar */}
          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Model Performance (%)
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                <YAxis domain={[50, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="AUC" fill="#3b82f6" radius={[4,4,0,0]} name="ROC-AUC" />
                <Bar dataKey="F1" fill="#8b5cf6" radius={[4,4,0,0]} name="F1-Score" />
                <Bar dataKey="Recall" fill="#10b981" radius={[4,4,0,0]} name="Recall" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* ROC Curve */}
        <motion.div
          className="glass-card p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            ROC Curve Simulation
          </h3>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            True Positive Rate vs False Positive Rate for top 3 models
          </p>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={rocData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="fpr" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} label={{ value: 'FPR', position: 'insideBottom', offset: -5, fill: 'var(--text-secondary)' }} />
              <YAxis domain={[0, 1]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} label={{ value: 'TPR', angle: -90, position: 'insideLeft', fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line dataKey="tpr_xgb" stroke="#3b82f6" strokeWidth={2} dot={false} name="XGBoost (AUC=0.997)" />
              <Line dataKey="tpr_rf" stroke="#10b981" strokeWidth={2} dot={false} name="RandomForest (AUC=0.988)" />
              <Line dataKey="tpr_lr" stroke="#8b5cf6" strokeWidth={2} dot={false} name="LogisticReg (AUC=0.972)" />
              <Line dataKey="random" stroke="rgba(255,255,255,0.3)" strokeDasharray="5 5" strokeWidth={1} dot={false} name="Random Baseline" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Model Radar Comparison
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <PolarRadiusAxis domain={[50, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} />
              {Object.keys(modelColors).map((name) => (
                <Radar
                  key={name}
                  name={name}
                  dataKey={name}
                  stroke={modelColors[name]}
                  fill={modelColors[name]}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              ))}
              <Legend />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </AppLayout>
  );
}
