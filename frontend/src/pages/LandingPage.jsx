// Landing Page — Hero section with animated AI illustration
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdShield, MdArrowForward, MdSecurity, MdSpeed, MdAnalytics } from 'react-icons/md';
import { FaBrain, FaChartLine, FaLock } from 'react-icons/fa';

const features = [
  { icon: FaBrain, title: 'AI-Powered Detection', desc: '5 ML models trained on real fraud data with 99%+ accuracy', color: '#3b82f6' },
  { icon: MdSecurity, title: 'Real-Time Analysis', desc: 'Instant predictions with SHAP explainability', color: '#8b5cf6' },
  { icon: FaChartLine, title: 'Analytics Dashboard', desc: 'Live charts, trends, and model performance metrics', color: '#10b981' },
  { icon: FaLock, title: 'Enterprise Security', desc: 'JWT auth, rate limiting, and encrypted data', color: '#f59e0b' },
];

const stats = [
  { value: '99.2%', label: 'Detection Accuracy' },
  { value: '284K+', label: 'Transactions Analyzed' },
  { value: '5', label: 'ML Models' },
  { value: '<50ms', label: 'Response Time' },
];

// Animated AI orb component
function AIOrb() {
  return (
    <div className="relative flex items-center justify-center w-80 h-80">
      {/* Outer rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: `${100 + i * 60}px`,
            height: `${100 + i * 60}px`,
            borderColor: `rgba(59, 130, 246, ${0.3 - i * 0.08})`,
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 8 + i * 4, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      
      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{
            background: i % 2 === 0 ? '#3b82f6' : '#8b5cf6',
            top: `${Math.sin((i / 6) * Math.PI * 2) * 100 + 120}px`,
            left: `${Math.cos((i / 6) * Math.PI * 2) * 100 + 120}px`,
          }}
          animate={{
            y: [-5, 5, -5],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{ duration: 2 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Center shield */}
      <motion.div
        className="relative z-10 w-28 h-28 rounded-3xl flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <MdShield size={56} color="white" />
        {/* Glow */}
        <div className="absolute inset-0 rounded-3xl" style={{
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          filter: 'blur(20px)',
          opacity: 0.5,
          zIndex: -1,
        }} />
      </motion.div>

      {/* Scan line effect */}
      <motion.div
        className="absolute rounded-full border-2"
        style={{ width: 180, height: 180, borderColor: 'rgba(59,130,246,0.6)' }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0, 0.8] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
      />
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Background */}
      <div className="animated-bg" />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(59,130,246,0.15), transparent)' }} />
      </div>

      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-8 py-5 relative z-10">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
            <MdShield size={22} color="white" />
          </div>
          <span className="font-bold text-xl gradient-text">FraudGuard AI</span>
        </motion.div>

        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm font-medium px-4 py-2 rounded-xl transition-all"
            style={{ color: 'var(--text-secondary)' }}
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('/detect')}
            className="btn-primary text-sm"
          >
            Try Now
          </button>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col lg:flex-row items-center justify-between px-8 lg:px-20 py-16 gap-12 max-w-7xl mx-auto">
        {/* Left Content */}
        <div className="flex-1 max-w-2xl">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.3)',
              color: '#3b82f6',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-sm font-medium">Live AI Detection System</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-5xl lg:text-6xl font-black leading-tight mb-6"
            style={{ color: 'var(--text-primary)' }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Detect Credit Card{' '}
            <span className="gradient-text">Fraud</span>{' '}
            with AI Precision
          </motion.h1>

          <motion.p
            className="text-lg mb-8 leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Our AI-powered system uses 5 machine learning models — Logistic Regression, 
            Random Forest, XGBoost, LightGBM, and CatBoost — trained on real transaction 
            data to identify fraud with exceptional accuracy in milliseconds.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <button
              onClick={() => navigate('/detect')}
              className="btn-primary flex items-center gap-2 text-base px-8 py-4"
            >
              Start Detection <MdArrowForward />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-ghost flex items-center gap-2 text-base px-8 py-4"
            >
              <MdAnalytics /> View Dashboard
            </button>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                className="text-center p-3 rounded-xl glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
              >
                <div className="text-2xl font-black gradient-text">{stat.value}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right — AI Orb */}
        <motion.div
          className="flex-shrink-0"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <AIOrb />
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-8 lg:px-20 py-16 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Why Choose <span className="gradient-text">FraudGuard AI</span>?
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Enterprise-grade fraud detection technology powered by advanced machine learning
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={i}
                className="glass-card glass-card-hover p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${feat.color}20`, border: `1px solid ${feat.color}40` }}>
                  <Icon size={24} color={feat.color} />
                </div>
                <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{feat.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA Bottom */}
      <section className="relative z-10 px-8 py-16 text-center">
        <motion.div
          className="max-w-2xl mx-auto glass-card p-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <MdShield size={48} className="mx-auto mb-4" style={{ color: '#3b82f6' }} />
          <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Ready to protect your transactions?
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            Start detecting fraud instantly — no setup required.
          </p>
          <button
            onClick={() => navigate('/detect')}
            className="btn-primary text-base px-10 py-4 flex items-center gap-2 mx-auto"
          >
            Start Free Detection <MdArrowForward />
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 border-t text-sm" style={{ borderColor: 'var(--border-glass)', color: 'var(--text-secondary)' }}>
        © 2024 FraudGuard AI · Built with React + FastAPI + Machine Learning
      </footer>
    </div>
  );
}
