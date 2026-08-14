// Main Sidebar Navigation Component
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdDashboard, MdSearch, MdHistory, MdBarChart,
  MdInfo, MdAdminPanelSettings, MdShield,
  MdChevronLeft, MdChevronRight, MdHome,
} from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/', icon: MdHome, label: 'Home' },
  { path: '/dashboard', icon: MdDashboard, label: 'Dashboard' },
  { path: '/detect', icon: MdSearch, label: 'Fraud Detection' },
  { path: '/analytics', icon: MdBarChart, label: 'Analytics' },
  { path: '/history', icon: MdHistory, label: 'History' },
  { path: '/about', icon: MdInfo, label: 'About' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { isAdmin } = useAuth();

  return (
    <motion.aside
      className={`sidebar fixed left-0 top-0 z-40 flex flex-col h-full transition-all duration-300`}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-glass)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'var(--border-glass)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
          <MdShield size={22} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="font-bold text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>
                FraudGuard
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>AI Detection System</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                className="flex items-center gap-3 mx-2 my-1 px-3 py-2.5 rounded-xl cursor-pointer transition-all relative"
                style={{
                  background: active ? 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(99,102,241,0.2))' : 'transparent',
                  color: active ? '#3b82f6' : 'var(--text-secondary)',
                  borderLeft: active ? '3px solid #3b82f6' : '3px solid transparent',
                }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                whileTap={{ scale: 0.97 }}
              >
                <Icon size={20} className="flex-shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}

        {/* Admin link */}
        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-glass)' }}>
          <Link to="/admin">
            <motion.div
              className="flex items-center gap-3 mx-2 my-1 px-3 py-2.5 rounded-xl cursor-pointer"
              style={{ color: isAdmin ? '#f59e0b' : 'var(--text-secondary)' }}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              whileTap={{ scale: 0.97 }}
            >
              <MdAdminPanelSettings size={20} className="flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm font-medium"
                  >
                    Admin {isAdmin && <span className="text-xs px-1.5 py-0.5 rounded-full ml-1" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>●</span>}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          </Link>
        </div>
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="m-3 p-2 rounded-xl flex items-center justify-center transition-all"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', color: 'var(--text-secondary)' }}
      >
        {collapsed ? <MdChevronRight size={18} /> : <MdChevronLeft size={18} />}
      </button>
    </motion.aside>
  );
}
