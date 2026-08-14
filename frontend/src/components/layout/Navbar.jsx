// Top navbar with theme toggle, user info
import { motion } from 'framer-motion';
import { MdSunny, MdNightlight, MdNotifications, MdPerson, MdLogout } from 'react-icons/md';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ title = 'Dashboard' }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <motion.header
      className="flex items-center justify-between px-6 py-4 border-b"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border-glass)',
        backdropFilter: 'blur(20px)',
      }}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Page Title */}
      <div>
        <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          AI-Powered Credit Card Fraud Detection
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <motion.button
          className="p-2 rounded-xl relative"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', color: 'var(--text-secondary)' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <MdNotifications size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </motion.button>

        {/* Theme Toggle */}
        <motion.button
          onClick={toggleTheme}
          className="p-2 rounded-xl"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', color: 'var(--text-secondary)' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Toggle theme"
        >
          {isDark ? <MdSunny size={18} color="#f59e0b" /> : <MdNightlight size={18} color="#3b82f6" />}
        </motion.button>

        {/* User avatar */}
        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white' }}>
              {user?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-xl"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', color: '#ef4444' }}
            >
              <MdLogout size={16} />
            </button>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)' }}>
            <MdPerson size={18} style={{ color: 'var(--text-secondary)' }} />
          </div>
        )}
      </div>
    </motion.header>
  );
}
