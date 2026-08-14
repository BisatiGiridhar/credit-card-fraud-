import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DetectPage from './pages/DetectPage';
import ResultPage from './pages/ResultPage';
import AnalyticsPage from './pages/AnalyticsPage';
import HistoryPage from './pages/HistoryPage';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#0a1628',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#10b981', secondary: 'white' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: 'white' },
              },
            }}
          />

          <Routes>
            {/* Public landing page */}
            <Route path="/" element={<LandingPage />} />

            {/* App pages */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/detect" element={<DetectPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/about" element={<AboutPage />} />

            {/* Admin panel */}
            <Route path="/admin" element={<AdminPage />} />

            {/* 404 fallback */}
            <Route path="*" element={
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                <h1 style={{ fontSize: '6rem', fontWeight: 900, opacity: 0.3 }}>404</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Page not found</p>
                <a href="/" style={{ marginTop: '16px', color: '#3b82f6' }}>Go Home</a>
              </div>
            } />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
