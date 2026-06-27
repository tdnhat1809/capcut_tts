import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Mic2, 
  History, 
  Settings, 
  ShieldAlert,
  Bell,
  UserCircle,
  LogOut
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Fetch current user quota and info
    axios.get('/api/me')
      .then(res => setUser(res.data))
      .catch(err => {
        if (err.response?.status === 401) {
          localStorage.removeItem('tts_token');
          navigate('/login');
        }
      });
  }, [navigate, location.pathname]);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Studio (TTS)', path: '/studio', icon: Mic2 },
    { name: 'History', path: '/history', icon: History },
    ...(user?.role === 'admin' ? [{ name: 'Admin Panel', path: '/admin', icon: ShieldAlert }] : []),
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('tts_token');
    delete axios.defaults.headers.common['Authorization'];
    navigate('/login');
  };

  const quotaPercent = user ? Math.min((user.quota_used / user.quota_limit) * 100, 100) : 0;

  return (
    <div className="flex h-screen overflow-hidden bg-[#0A0A0B] text-gray-100 font-sans selection:bg-primary/30">
      {/* Background glow effects - Pro Max style */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[150px] pointer-events-none -z-10 mix-blend-screen" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[150px] pointer-events-none -z-10 mix-blend-screen" />

      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r border-white/5 bg-black/40 backdrop-blur-2xl z-20 relative">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)]">
            <Mic2 className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            TTS Pro
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group",
                  isActive 
                    ? "text-white bg-white/5" 
                    : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-xl border-l-2 border-primary"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className={cn("w-5 h-5 relative z-10 transition-colors", isActive ? "text-primary" : "group-hover:text-gray-300")} />
                <span className="font-medium relative z-10 text-sm">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Quota Info */}
        {user && (
          <div className="p-4 m-4 rounded-xl bg-gradient-to-b from-white/5 to-white/0 border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="text-[10px] text-gray-400 mb-3 font-semibold uppercase tracking-wider flex justify-between">
              <span>Plan: {user.role === 'admin' ? 'Unlimited' : 'Pro'}</span>
              <span className="text-primary">{quotaPercent.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-xs mb-1.5 font-medium">
              <span className="text-gray-300">Characters</span>
              <span className="font-mono text-gray-200">{user.quota_used.toLocaleString()} / {user.quota_limit.toLocaleString()}</span>
            </div>
            <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent relative"
                style={{ width: `${quotaPercent}%` }}
              >
                <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[shimmer_1s_linear_infinite]" />
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Top Header */}
        <header className="h-16 border-b border-white/5 bg-black/20 backdrop-blur-md flex items-center justify-end px-8 z-30">
          <div className="flex items-center gap-6">
            <button className="text-gray-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
            </button>
            <div className="flex items-center gap-4 pl-6 border-l border-white/10 group">
              <div className="text-right">
                <div className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{user?.full_name || 'Loading...'}</div>
                <div className="text-[11px] text-gray-400 font-mono">{user?.email}</div>
              </div>
              <div className="relative">
                <UserCircle className="w-9 h-9 text-gray-400 group-hover:text-white transition-colors cursor-pointer" />
                <button 
                  onClick={handleLogout}
                  className="absolute right-0 top-12 bg-black border border-white/10 rounded-lg p-2 text-red-400 flex items-center gap-2 text-sm font-medium opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap shadow-xl"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar relative z-0">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="max-w-7xl mx-auto h-full"
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
      
      <style>{`
        @keyframes shimmer {
          100% { background-position: 1rem 0; }
        }
      `}</style>
    </div>
  );
}
