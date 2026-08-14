// Result Page — shows prediction result with confidence, SHAP features, risk meter
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdWarning, MdCheckCircle, MdArrowBack, MdDownload, MdRefresh } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import AppLayout from '../components/layout/AppLayout';

// Circular risk gauge
function RiskMeter({ probability }) {
  const pct = probability * 100;
  const angle = -135 + (pct / 100) * 270;
  const color = pct < 25 ? '#10b981' : pct < 50 ? '#f59e0b' : pct < 75 ? '#ef4444' : '#dc2626';

  return (
    <div className="relative flex flex-col items-center">
      <svg width="180" height="120" viewBox="0 0 180 120">
        {/* Background arc */}
        <path
          d="M 20 110 A 70 70 0 1 1 160 110"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Foreground arc */}
        <path
          d="M 20 110 A 70 70 0 1 1 160 110"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * 220} 220`}
          opacity={0.9}
        />
        {/* Needle */}
        <line
          x1="90" y1="110"
          x2={90 + 55 * Math.cos((angle * Math.PI) / 180)}
          y2={110 + 55 * Math.sin((angle * Math.PI) / 180)}
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="90" cy="110" r="6" fill={color} />
      </svg>
      <div className="text-2xl font-black mt-1" style={{ color }}>
        {pct.toFixed(1)}%
      </div>
      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Fraud Probability</div>
    </div>
  );
}

const RISK_CONFIG = {
  Low: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', emoji: '🟢' },
  Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', emoji: '🟡' },
  High: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', emoji: '🔴' },
  Critical: { color: '#dc2626', bg: 'rgba(220,38,38,0.2)', border: 'rgba(220,38,38,0.5)', emoji: '🚨' },
};

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <AppLayout title="Result">
        <div className="text-center py-20">
          <p style={{ color: 'var(--text-secondary)' }}>No prediction result found.</p>
          <button onClick={() => navigate('/detect')} className="btn-primary mt-4">
            Go to Detection
          </button>
        </div>
      </AppLayout>
    );
  }

  const isFraud = result.prediction === 'Fraud';
  const riskConfig = RISK_CONFIG[result.risk_level] || RISK_CONFIG.Low;
  const shapData = (result.shap_features || []).slice(0, 10).map((f) => ({
    name: f.feature,
    shap: parseFloat(f.shap_value.toFixed(4)),
  }));

  const handleDownload = () => {
    const content = JSON.stringify(result, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraud_result_${result.prediction_id}.json`;
    a.click();
  };

  return (
    <AppLayout title="Prediction Result">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate('/detect')}
          className="flex items-center gap-2 mb-6 text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          <MdArrowBack /> Back to Detection
        </button>

        {/* Main Result Card */}
        <motion.div
          className="glass-card p-8 mb-6 text-center"
          style={{
            border: `1px solid ${isFraud ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
            boxShadow: isFraud ? '0 0 60px rgba(239,68,68,0.15)' : '0 0 60px rgba(16,185,129,0.15)',
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Icon */}
          <motion.div
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: isFraud ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)' }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {isFraud ? (
              <MdWarning size={48} color="#ef4444" />
            ) : (
              <MdCheckCircle size={48} color="#10b981" />
            )}
          </motion.div>

          {/* Prediction Label */}
          <motion.h1
            className="text-5xl font-black mb-3"
            style={{ color: isFraud ? '#ef4444' : '#10b981' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {result.prediction}
          </motion.h1>

          <p className="text-lg font-medium mb-6" style={{ color: 'var(--text-secondary)' }}>
            {isFraud
              ? 'This transaction has been flagged as potentially fraudulent'
              : 'This transaction appears to be legitimate and safe'}
          </p>

          {/* Risk Badge */}
          <div
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full font-bold text-lg mb-8"
            style={{ background: riskConfig.bg, border: `1px solid ${riskConfig.border}`, color: riskConfig.color }}
          >
            {riskConfig.emoji} {result.risk_level} Risk
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="glass-card p-4">
              <div className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                {result.confidence.toFixed(1)}%
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Confidence</div>
            </div>
            <div className="glass-card p-4">
              <div className="text-2xl font-black" style={{ color: '#ef4444' }}>
                {(result.fraud_probability * 100).toFixed(2)}%
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Fraud Probability</div>
            </div>
            <div className="glass-card p-4">
              <div className="text-2xl font-black" style={{ color: '#10b981' }}>
                {(result.legitimate_probability * 100).toFixed(2)}%
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Legit Probability</div>
            </div>
            <div className="glass-card p-4">
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                #{result.prediction_id}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Record ID</div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 justify-center">
            <button onClick={handleDownload} className="btn-ghost flex items-center gap-2 px-6 py-2 text-sm">
              <MdDownload size={16} /> Download Result
            </button>
            <button onClick={() => navigate('/detect')} className="btn-primary flex items-center gap-2 px-6 py-2 text-sm">
              <MdRefresh size={16} /> New Prediction
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Risk Meter */}
          <motion.div
            className="glass-card p-6 text-center"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Risk Meter</h3>
            <RiskMeter probability={result.fraud_probability} />
            <div className="flex justify-between text-xs mt-2 px-4" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: '#10b981' }}>Low Risk</span>
              <span style={{ color: '#dc2626' }}>Critical</span>
            </div>
            <div className="mt-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Model: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{result.model_used}</span>
            </div>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Recommendations
            </h3>
            <ul className="space-y-3">
              {(result.recommendations || []).map((rec, i) => (
                <motion.li
                  key={i}
                  className="flex items-start gap-3 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                >
                  <span className="mt-0.5 flex-shrink-0" style={{ color: isFraud ? '#ef4444' : '#10b981' }}>
                    {isFraud ? '⚠️' : '✅'}
                  </span>
                  {rec}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* SHAP Feature Importance */}
        {shapData.length > 0 && (
          <motion.div
            className="glass-card p-6 mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              🧠 AI Explanation — Top Contributing Features
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              SHAP values show how each feature contributed to this prediction. 
              Positive values → pushed toward Fraud; Negative → pushed toward Legitimate.
            </p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={shapData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} width={40} />
                <Tooltip
                  formatter={(val) => [val.toFixed(4), 'SHAP Value']}
                  contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', borderRadius: 8 }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar dataKey="shap" radius={[0, 4, 4, 0]}>
                  {shapData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.shap > 0 ? '#ef4444' : '#10b981'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
              🔴 Red = contributed to Fraud prediction · 🟢 Green = contributed to Legitimate prediction
            </p>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
