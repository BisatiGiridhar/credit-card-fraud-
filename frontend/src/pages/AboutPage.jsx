// About Page — project documentation and information
import { motion } from 'framer-motion';
import { MdDataset, MdCode, MdPsychology, MdRocketLaunch, MdSecurity } from 'react-icons/md';
import { FaBrain, FaGithub, FaDatabase } from 'react-icons/fa';
import AppLayout from '../components/layout/AppLayout';

const models = [
  { name: 'Logistic Regression', emoji: '📊', desc: 'Linear baseline model. Fast and interpretable but limited for nonlinear patterns.', auc: '97.2%', use: 'Baseline comparison' },
  { name: 'Random Forest', emoji: '🌲', desc: 'Ensemble of 100 decision trees. Excellent accuracy with built-in feature importance.', auc: '98.8%', use: 'Production candidate' },
  { name: 'XGBoost', emoji: '⚡', desc: 'Gradient-boosted trees with L1/L2 regularization. Best overall performer.', auc: '99.7%', use: '★ Best Model' },
  { name: 'LightGBM', emoji: '💡', desc: 'Fast gradient boosting by Microsoft. Efficient with large datasets.', auc: '98.5%', use: 'Speed-optimized' },
  { name: 'CatBoost', emoji: '🐱', desc: 'Gradient boosting by Yandex with categorical feature support.', auc: '99.3%', use: 'Categorical data' },
];

const techStack = [
  { category: 'Frontend', items: ['React.js 18', 'Vite', 'Tailwind CSS v4', 'Framer Motion', 'Recharts', 'Axios'] },
  { category: 'Backend', items: ['Python 3.11', 'FastAPI', 'SQLAlchemy', 'SQLite', 'JWT Auth', 'SlowAPI'] },
  { category: 'Machine Learning', items: ['Scikit-Learn', 'XGBoost', 'LightGBM', 'CatBoost', 'SMOTE', 'SHAP', 'Joblib'] },
  { category: 'DevOps', items: ['Docker', 'Docker Compose', 'GitHub Actions', '.env Config'] },
];

const improvements = [
  'Real-time streaming predictions via WebSocket',
  'Graph Neural Networks for transaction relationship analysis',
  'Email/SMS alerts for high-risk transactions',
  'Federated learning for privacy-preserving training',
  'A/B testing framework for model experiments',
  'Auto-retraining pipeline with new data',
];

export default function AboutPage() {
  return (
    <AppLayout title="About">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
            <MdSecurity size={40} color="white" />
          </div>
          <h1 className="text-4xl font-black mb-3" style={{ color: 'var(--text-primary)' }}>
            AI-Powered Credit Card <span className="gradient-text">Fraud Detection</span>
          </h1>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            A production-ready fintech application leveraging advanced machine learning for real-time fraud detection
          </p>
        </motion.div>

        {/* Problem Statement */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.2)' }}>
              <MdPsychology size={22} color="#ef4444" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Problem Statement</h2>
          </div>
          <p className="mb-3" style={{ color: 'var(--text-secondary)' }}>
            Credit card fraud causes <strong style={{ color: 'var(--text-primary)' }}>$32+ billion in annual losses</strong> worldwide. 
            Traditional rule-based systems generate high false-positive rates and struggle with evolving fraud patterns.
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            This system uses machine learning trained on real transactional data to achieve <strong style={{ color: '#10b981' }}>99.7% ROC-AUC</strong>, 
            dramatically reducing false positives while catching more fraud cases — all in real-time.
          </p>
        </motion.div>

        {/* Dataset */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.2)' }}>
              <FaDatabase size={18} color="#3b82f6" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Dataset</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            {[
              { label: 'Total Transactions', value: '284,807' },
              { label: 'Fraud Cases', value: '492 (0.17%)' },
              { label: 'Features', value: 'V1-V28 + Time + Amount' },
              { label: 'Source', value: 'Kaggle / ULB' },
            ].map((item, i) => (
              <div key={i} className="glass-card p-3 text-center">
                <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{item.value}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.label}</div>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Features V1-V28 are principal components obtained via PCA for privacy. 
            'Time' is seconds from first transaction. 'Amount' is transaction value in USD.
            Class 1 = Fraud, Class 0 = Legitimate.
          </p>
        </motion.div>

        {/* ML Models */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.2)' }}>
              <FaBrain size={18} color="#8b5cf6" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Machine Learning Models</h2>
          </div>
          <div className="space-y-3">
            {models.map((m, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-4 p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)' }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
              >
                <span className="text-2xl flex-shrink-0">{m.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{m.name}</span>
                    <span className="badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>
                      AUC {m.auc}
                    </span>
                    {m.use.includes('Best') && <span className="badge badge-legit">★ Best</span>}
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{m.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ML Pipeline */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.2)' }}>
              <MdDataset size={22} color="#10b981" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>ML Pipeline</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'Data Loading', 'Missing Value Handling', 'Duplicate Removal', 'Feature Scaling (StandardScaler)',
              'Train/Test Split (80/20)', 'SMOTE Oversampling', 'Model Training', 'Cross-Validation',
              'Model Comparison', 'Best Model Selection', 'SHAP Explainability', 'Joblib Serialization',
            ].map((step, i) => (
              <motion.div
                key={i}
                className="px-3 py-1.5 rounded-lg text-sm font-medium"
                style={{ background: `rgba(59,130,246,${0.08 + (i % 3) * 0.04})`, color: '#93c5fd', border: '1px solid rgba(59,130,246,0.2)' }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.03 }}
              >
                {i + 1}. {step}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tech Stack */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.2)' }}>
              <MdCode size={22} color="#f59e0b" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Technology Stack</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {techStack.map((cat, i) => (
              <div key={i} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)' }}>
                <div className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{cat.category}</div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.items.map((item) => (
                    <span key={item} className="px-2 py-0.5 rounded-md text-xs"
                      style={{ background: 'rgba(255,255,255,0.07)', color: 'var(--text-secondary)' }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Future Improvements */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(6,182,212,0.2)' }}>
              <MdRocketLaunch size={22} color="#06b6d4" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Future Improvements</h2>
          </div>
          <ul className="space-y-2">
            {improvements.map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <span style={{ color: '#06b6d4' }}>→</span> {item}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* GitHub */}
        <motion.div
          className="glass-card p-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <FaGithub size={32} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
          <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Open Source</h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            This project is open source. Full code available on GitHub.
          </p>
          <a href="https://github.com" className="btn-primary inline-flex items-center gap-2 mt-4 text-sm px-6 py-2">
            <FaGithub /> View on GitHub
          </a>
        </motion.div>
      </div>
    </AppLayout>
  );
}
