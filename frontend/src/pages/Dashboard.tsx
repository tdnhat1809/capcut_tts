import { motion } from 'framer-motion';
import { 
  Activity, Users, Zap, Clock, ArrowUpRight, BarChart3, Mic2, 
  ChevronDown
} from 'lucide-react';
import { cn } from '../lib/utils';

const stats = [
  { name: 'Total Requests', value: '124,592', change: '+12.5%', icon: Activity, trend: 'up', color: 'from-blue-500 to-cyan-400' },
  { name: 'Characters Synthesized', value: '45.2M', change: '+8.2%', icon: Mic2, trend: 'up', color: 'from-primary to-accent' },
  { name: 'Avg. Latency', value: '1.2s', change: '-15.3%', icon: Zap, trend: 'down', color: 'from-emerald-500 to-green-400' },
  { name: 'Active Users', value: '1,429', change: '+2.4%', icon: Users, trend: 'up', color: 'from-orange-500 to-yellow-400' },
];

export default function Dashboard() {
  return (
    <div className="space-y-8 relative z-10">
      
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 tracking-tight">System Overview</h1>
          <p className="text-gray-400 text-sm mt-1.5 font-medium">Monitor your TTS API usage and performance</p>
        </div>
        <div className="flex gap-3 relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
          <button className="relative flex items-center gap-2 bg-black/80 border border-white/10 rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-200 hover:text-white transition-colors">
            Last 7 Days <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, ease: "easeOut" }}
              key={stat.name}
              className="glass-panel rounded-3xl p-6 relative overflow-hidden group border border-white/5 hover:border-white/20 transition-all duration-500 shadow-xl"
            >
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="relative">
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-20 blur-md rounded-xl", stat.color)} />
                  <div className="relative p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 transition-transform duration-500">
                    <Icon className="w-6 h-6 text-white drop-shadow-md" />
                  </div>
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border",
                  stat.trend === 'up' 
                    ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shadow-[0_0_10px_rgba(52,211,153,0.1)]" 
                    : "text-red-400 bg-red-400/10 border-red-400/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]"
                )}>
                  {stat.change}
                  <ArrowUpRight className={cn("w-3.5 h-3.5", stat.trend === 'down' && "rotate-90")} />
                </div>
              </div>
              <div className="text-4xl font-extrabold text-white mb-2 tracking-tight drop-shadow-sm relative z-10">{stat.value}</div>
              <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider relative z-10">{stat.name}</div>
              
              {/* Decorative background glow inside card */}
              <div className={cn("absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-[50px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none bg-gradient-to-br", stat.color)} />
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section (Mock) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 glass-panel rounded-3xl p-7 h-[420px] flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
          
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h2 className="text-lg font-bold text-white flex items-center gap-3 tracking-tight">
              <div className="p-2 bg-primary/20 rounded-lg border border-primary/30">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              API Usage Trend
            </h2>
          </div>
          
          <div className="flex-1 flex items-end justify-between gap-3 pt-4 px-2 relative z-10">
            {[40, 55, 45, 75, 65, 85, 100, 70, 80, 95, 60, 50, 80, 90].map((h, i) => (
              <div key={i} className="w-full bg-black/40 rounded-t-lg hover:bg-white/5 transition-colors relative group/bar h-full flex items-end border-t border-x border-white/5">
                <div 
                  className="w-full bg-gradient-to-t from-primary/80 to-accent rounded-t-lg transition-all duration-700 ease-out group-hover/bar:brightness-125 relative overflow-hidden" 
                  style={{ height: `${h}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full opacity-0 group-hover/bar:opacity-100 group-hover/bar:animate-[shimmer_1s_infinite] transition-opacity" />
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black border border-white/10 text-[11px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover/bar:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-20 shadow-xl transform group-hover/bar:-translate-y-2">
                  <span className="text-primary">{h * 1234}</span> req
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] font-bold text-gray-500 mt-6 border-t border-white/10 pt-5 uppercase tracking-widest relative z-10">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-7 h-[420px] flex flex-col relative overflow-hidden">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-3 tracking-tight relative z-10">
            <div className="p-2 bg-accent/20 rounded-lg border border-accent/30">
              <Clock className="w-5 h-5 text-accent" />
            </div>
            Recent Activity
          </h2>
          
          <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-3 relative z-10">
            {[
              { text: "Generated 1.2k chars", time: "2 min ago", user: "admin@tts.pro", status: "success" },
              { text: "Created new Voice Clone", time: "15 min ago", user: "user@example.com", status: "success" },
              { text: "API Rate Limit Exceeded", time: "1 hour ago", user: "bot@system.com", status: "error" },
              { text: "Batch Job Completed", time: "2 hours ago", user: "system", status: "success" },
              { text: "Updated billing plan", time: "5 hours ago", user: "admin@tts.pro", status: "success" },
              { text: "Generated 500 chars", time: "6 hours ago", user: "test@test.com", status: "success" },
            ].map((log, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-2xl bg-black/40 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all duration-300 group">
                <div className={cn(
                  "w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 transition-transform group-hover:scale-125",
                  log.status === 'success' ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" : "bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.8)]"
                )} />
                <div>
                  <div className="text-[13px] font-semibold text-gray-200 group-hover:text-white transition-colors">{log.text}</div>
                  <div className="text-[11px] text-gray-500 mt-1 font-medium">{log.user} • {log.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
