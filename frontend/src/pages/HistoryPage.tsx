import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
  Download, Play, Pause, Search, Filter,
  Trash2, RefreshCw, FileAudio, Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

interface TTSResult {
  id: string;
  text: string;
  voice_name: string;
  audio_url: string;
  duration: number;
  created_at: number;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<TTSResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = () => {
    axios.get('/api/history')
      .then(res => setHistory(res.data))
      .catch(console.error);
  };

  const filteredHistory = history.filter(item => 
    item.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.voice_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const togglePlay = (url: string, id: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        setPlayingId(id);
      }
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col relative z-10">
      <audio 
        ref={audioRef} 
        onEnded={() => setPlayingId(null)}
        className="hidden"
      />
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Audio History</h1>
          <p className="text-gray-400 text-sm mt-1.5 font-medium">Manage, download, and review your generated content</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-sm font-semibold text-white transition-all duration-300 shadow-lg">
            <Download className="w-4 h-4" /> Export All
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-3xl flex flex-col flex-1 overflow-hidden border border-white/10 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)]">
        {/* Toolbar */}
        <div className="p-5 border-b border-white/5 flex gap-4 items-center bg-white/[0.02]">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search text or voice models..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium text-gray-200 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:border-white/20 transition-all">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/60 sticky top-0 z-20 backdrop-blur-xl">
              <tr>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5">Content Snippet</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 w-48">Voice Model</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 w-32">Duration</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 w-48">Generated On</th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-gray-500">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileAudio className="w-10 h-10 opacity-30" />
                    </div>
                    <span className="font-semibold text-gray-400">No generated audio found</span>
                    <p className="text-sm mt-1">Start synthesizing in the Studio to see your history.</p>
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {filteredHistory.map((item) => (
                    <motion.tr 
                      key={item.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="hover:bg-white/5 transition-colors group relative"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4 relative z-10">
                          <button 
                            onClick={() => togglePlay(item.audio_url, item.id)}
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg shrink-0",
                              playingId === item.id 
                                ? "bg-primary text-white shadow-primary/30" 
                                : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                            )}
                          >
                            {playingId === item.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                          </button>
                          <p className="text-[14px] text-gray-200 line-clamp-1 max-w-xl font-medium leading-relaxed">{item.text}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5 relative z-10">
                        <span className="text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg whitespace-nowrap uppercase tracking-wider">
                          {item.voice_name}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-400 font-mono font-medium relative z-10">
                        {(item.duration / 1000).toFixed(1)}s
                      </td>
                      <td className="px-6 py-5 relative z-10">
                        <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
                          <Clock className="w-4 h-4 opacity-50" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right relative z-10">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-primary hover:bg-white/10 transition-colors" title="Regenerate">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <a href={item.audio_url} download className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors" title="Download">
                            <Download className="w-4 h-4" />
                          </a>
                          <button className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
