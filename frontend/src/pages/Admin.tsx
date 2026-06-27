import { ShieldAlert, Users, Database, Settings2, Activity, Cpu } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Admin() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            Administration
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage system configurations, users, and resources</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Server Status */}
        <div className="glass-panel rounded-2xl p-6 md:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-accent" />
            System Health
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-black/40 rounded-xl p-4 border border-white/5">
              <div className="text-sm text-gray-400 mb-2 flex items-center gap-2"><Cpu className="w-4 h-4"/> CPU Usage</div>
              <div className="text-2xl font-bold text-white mb-2">42%</div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className="w-[42%] h-full bg-emerald-400" />
              </div>
            </div>
            <div className="bg-black/40 rounded-xl p-4 border border-white/5">
              <div className="text-sm text-gray-400 mb-2 flex items-center gap-2"><Database className="w-4 h-4"/> Memory (RAM)</div>
              <div className="text-2xl font-bold text-white mb-2">12.4 GB</div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className="w-[70%] h-full bg-yellow-400" />
              </div>
            </div>
            <div className="bg-black/40 rounded-xl p-4 border border-white/5">
              <div className="text-sm text-gray-400 mb-2 flex items-center gap-2"><Settings2 className="w-4 h-4"/> Queue Length</div>
              <div className="text-2xl font-bold text-white mb-2">15</div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className="w-[15%] h-full bg-primary" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-left transition-colors flex justify-between items-center">
              Clear Cache <span className="text-xs bg-black/50 px-2 py-1 rounded text-gray-400">1.2GB</span>
            </button>
            <button className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-left transition-colors flex justify-between items-center">
              Sync Voices <span className="text-xs text-primary">Update</span>
            </button>
            <button className="w-full py-3 px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-sm font-medium text-red-400 text-left transition-colors">
              Restart API Worker
            </button>
          </div>
        </div>
      </div>

      {/* User Management Mock Table */}
      <div className="glass-panel rounded-2xl p-6 mt-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            User Management
          </h2>
          <button className="text-sm bg-primary/20 text-primary px-4 py-2 rounded-lg font-medium hover:bg-primary/30 transition-colors">
            + Invite User
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">User</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Role</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Plan</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Quota Used</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                { name: 'Admin System', email: 'admin@tts.pro', role: 'Super Admin', plan: 'Enterprise', quota: '4.2M / ∞', status: 'Active' },
                { name: 'John Doe', email: 'john@example.com', role: 'User', plan: 'Pro', quota: '850k / 1M', status: 'Active' },
                { name: 'Jane Smith', email: 'jane@example.com', role: 'User', plan: 'Basic', quota: '100k / 100k', status: 'Rate Limited' },
              ].map((user, i) => (
                <tr key={i} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="font-medium text-sm text-gray-200">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">{user.role}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300">{user.plan}</td>
                  <td className="px-4 py-3 text-sm text-gray-400 font-mono">{user.quota}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "text-xs px-2 py-1 rounded font-medium",
                      user.status === 'Active' ? "text-emerald-400 bg-emerald-400/10" : "text-yellow-400 bg-yellow-400/10"
                    )}>
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
