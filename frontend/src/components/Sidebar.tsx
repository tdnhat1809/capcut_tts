import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Mic2, 
  Wand2, 
  History, 
  CreditCard, 
  Settings,
  LogOut,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

export default function Sidebar() {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Mic2, label: 'Studio Editor', path: '/studio' },
    { icon: Wand2, label: 'Voice Cloning', path: '/voices' },
    { icon: History, label: 'History & Batch', path: '/history' },
  ];

  const bottomItems = [
    { icon: CreditCard, label: 'Billing & Quota', path: '/billing' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="w-64 h-screen border-r border-white/10 bg-black/40 backdrop-blur-xl flex flex-col p-4">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2 mb-8 mt-2">
        <div className="relative">
          <div className="absolute inset-0 bg-primary blur-lg opacity-50 rounded-full"></div>
          <div className="relative w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center text-white shadow-lg border border-white/20">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight text-white">ElevenCut</h1>
          <p className="text-[10px] uppercase tracking-widest text-primary font-semibold">Enterprise TTS</p>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group",
              isActive 
                ? "text-white bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]" 
                : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
            )}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="activeNav" 
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-gray-500 group-hover:text-gray-300")} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Nav */}
      <div className="mt-auto space-y-1 pt-4 border-t border-white/10">
        {bottomItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              isActive ? "text-white bg-white/10" : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
            )}
          >
            <item.icon className="w-5 h-5 text-gray-500" />
            {item.label}
          </NavLink>
        ))}
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 mt-2">
          <LogOut className="w-5 h-5 text-gray-500" />
          Sign out
        </button>
      </div>
      
      {/* User Profile Mini */}
      <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs">
          AD
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">Admin User</p>
          <p className="text-xs text-gray-400 truncate">Pro Plan</p>
        </div>
      </div>
    </div>
  );
}
