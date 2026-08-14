// Main app layout wrapping sidebar + content
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function AppLayout({ children, title }) {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Animated background blobs */}
      <div className="animated-bg" />
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col" style={{ marginLeft: '260px', minWidth: 0 }}>
        <Navbar title={title} />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
