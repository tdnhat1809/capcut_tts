import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, Settings2, Wand2, History, Volume2, 
  Loader2, Languages, CheckCircle2, AlertCircle, Download, FileAudio
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Voice {
  lan: string;
  lang: string;
  voice_type: string;
  display_name: string;
  resource_id: string;
}

interface TTSResult {
  id: string;
  text: string;
  voice_name: string;
  audio_url: string;
  duration: number;
  created_at: number;
}

export default function Studio() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [text, setText] = useState('Chào mừng bạn đến với hệ thống CapCut TTS Pro.\nHôm nay là một ngày tuyệt vời để sáng tạo nội dung!');
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [rate, setRate] = useState(1.0);
  const [pitch] = useState(0);
  const [volume] = useState(100);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState('');
  
  const [history, setHistory] = useState<TTSResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'text' | 'ssml'>('text');
  
  // Audio Player State
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fetch voices
    axios.get('/api/voices')
      .then(res => {
        setVoices(res.data);
        const viVoice = res.data.find((v: Voice) => v.voice_type === 'BV074_streaming') || res.data[0];
        setSelectedVoice(viVoice);
      })
      .catch(console.error);
      
    // Fetch history
    fetchHistory();
  }, []);

  const fetchHistory = () => {
    axios.get('/api/history')
      .then(res => setHistory(res.data))
      .catch(console.error);
  };

  const handleGenerate = async () => {
    if (!text.trim() || !selectedVoice) return;
    
    setIsLoading(true);
    setLoadingStatus('Queuing task...');
    setError('');
    
    try {
      const res = await axios.post('/api/tts', {
        text: text.trim(),
        voice: selectedVoice.voice_type,
        resource_id: selectedVoice.resource_id,
        rate: rate
      });
      
      const jobId = res.data.job_id;
      pollJob(jobId);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Đã xảy ra lỗi khi tạo audio. Vui lòng kiểm tra quota.");
      setIsLoading(false);
    }
  };

  const pollJob = (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`/api/tts/${jobId}`);
        const status = res.data.status;
        
        if (status === 'processing') {
          setLoadingStatus('Synthesizing audio...');
        } else if (status === 'completed') {
          clearInterval(interval);
          setLoadingStatus('');
          setIsLoading(false);
          fetchHistory();
          playAudio(res.data.audio_url);
          
          // trigger layout re-render for quota update (lazy approach for now)
          window.dispatchEvent(new Event('quota-update')); 
        } else if (status === 'failed') {
          clearInterval(interval);
          setError(res.data.error_msg || "Task failed processing.");
          setIsLoading(false);
        }
      } catch (err) {
        clearInterval(interval);
        setError("Error polling task status.");
        setIsLoading(false);
      }
    }, 2000);
  };

  const playAudio = (url: string) => {
    if (currentAudio === url && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      setCurrentAudio(url);
      setTimeout(() => {
        audioRef.current?.play();
        setIsPlaying(true);
      }, 50);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  const filteredVoices = voices.filter(v => 
    v.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.lang.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full pb-4 relative">
      <audio 
        ref={audioRef} 
        src={currentAudio || undefined} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        className="hidden"
      />

      {/* Main Studio Area */}
      <div className="flex-1 space-y-6 flex flex-col min-h-0">
        <div className="flex justify-between items-center relative z-10">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 tracking-tight">
            TTS Studio
          </h1>
          <div className="flex bg-black/40 rounded-xl p-1.5 border border-white/5 shadow-inner">
            <button 
              className={cn("px-5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300", activeTab === 'text' ? "bg-white/10 text-white shadow-sm" : "text-gray-400 hover:text-white")}
              onClick={() => setActiveTab('text')}
            >
              Text
            </button>
            <button 
              className={cn("px-5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300", activeTab === 'ssml' ? "bg-white/10 text-white shadow-sm" : "text-gray-400 hover:text-white")}
              onClick={() => setActiveTab('ssml')}
            >
              SSML
            </button>
          </div>
        </div>

        {/* Input Area */}
        <section className="relative rounded-3xl p-[1px] flex flex-col flex-shrink-0 overflow-hidden group">
          {/* Gradient Border Glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/50 via-accent/50 to-primary/50 opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-3xl" />
          
          <div className="relative glass-panel rounded-[23px] flex flex-col overflow-hidden bg-[#0A0A0B]/80 h-full">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex gap-4">
                <button className="text-xs font-medium flex items-center gap-1.5 text-gray-400 hover:text-primary transition-colors bg-white/5 px-3 py-1.5 rounded-md hover:bg-white/10">
                  <Languages className="w-4 h-4" /> Normalize Text
                </button>
                <button className="text-xs font-medium flex items-center gap-1.5 text-gray-400 hover:text-primary transition-colors bg-white/5 px-3 py-1.5 rounded-md hover:bg-white/10">
                  <FileAudio className="w-4 h-4" /> Add Pause
                </button>
              </div>
              <div className="px-3 py-1 bg-white/5 rounded-md border border-white/5">
                <span className="text-xs text-gray-400 font-mono font-medium tracking-wide">
                  <span className="text-primary">{text.length}</span> / 5000 chars
                </span>
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-48 bg-transparent p-6 text-[15px] focus:outline-none resize-none font-medium text-gray-200 placeholder:text-gray-600 custom-scrollbar leading-relaxed"
              placeholder={activeTab === 'text' ? "Enter your text here to synthesize..." : "<speak>\n  <prosody rate=\"slow\">Xin chào!</prosody>\n</speak>"}
            />
          </div>
        </section>

        {/* Parameters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
          {/* Voice Selection */}
          <section className="glass-panel rounded-3xl p-6 flex flex-col h-full min-h-0 relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px] pointer-events-none group-hover:bg-primary/20 transition-colors duration-500" />
            
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-gray-200 uppercase tracking-wider">
              <Settings2 className="w-4 h-4 text-primary" />
              Voice Selection
            </h2>
            
            <input 
              type="text"
              placeholder="Search voices (e.g. vi-VN, English)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 mb-4 text-sm font-medium focus:outline-none focus:border-primary/50 text-gray-200 placeholder-gray-600 transition-all focus:ring-2 focus:ring-primary/20"
            />
            
            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-3 pb-2">
              {voices.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-sm font-medium">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 opacity-50" />
                  Loading voice models...
                </div>
              ) : (
                filteredVoices.map(voice => (
                  <button
                    key={voice.resource_id}
                    onClick={() => setSelectedVoice(voice)}
                    className={cn(
                      "w-full text-left px-5 py-3.5 rounded-xl transition-all duration-300 flex items-center justify-between border relative overflow-hidden group/btn",
                      selectedVoice?.resource_id === voice.resource_id 
                        ? "bg-primary/10 border-primary/40 shadow-[0_0_20px_rgba(139,92,246,0.15)]" 
                        : "bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10"
                    )}
                  >
                    {selectedVoice?.resource_id === voice.resource_id && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                    )}
                    <div className="relative z-10">
                      <div className={cn("font-semibold text-[15px] transition-colors", selectedVoice?.resource_id === voice.resource_id ? "text-primary" : "text-gray-200 group-hover/btn:text-white")}>{voice.display_name}</div>
                      <div className="text-[11px] text-gray-500 mt-1.5 uppercase tracking-wider font-semibold">{voice.lang} • {voice.voice_type.split('_')[0]}</div>
                    </div>
                    {selectedVoice?.resource_id === voice.resource_id && (
                      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10">
                        <CheckCircle2 className="w-5 h-5 text-primary drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                      </motion.div>
                    )}
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Advanced Controls */}
          <section className="flex flex-col gap-6">
            <div className="glass-panel rounded-3xl p-6 flex-1 relative group overflow-hidden">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-[40px] pointer-events-none group-hover:bg-accent/20 transition-colors duration-500" />
              
              <h2 className="text-sm font-bold mb-7 flex items-center gap-2 text-gray-200 uppercase tracking-wider relative z-10">
                <Volume2 className="w-4 h-4 text-accent" />
                Parameters
              </h2>
              
              <div className="space-y-8 relative z-10">
                <div>
                  <div className="flex justify-between text-xs mb-3 font-semibold text-gray-400">
                    <span className="uppercase tracking-wider">Speed (Rate)</span>
                    <span className="text-primary font-mono bg-primary/10 px-2 py-0.5 rounded text-[10px]">{rate.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="2.0" step="0.1" value={rate}
                    onChange={(e) => setRate(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-gray-800/80 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                  />
                </div>
                
                <div className="opacity-60 cursor-not-allowed">
                  <div className="flex justify-between text-xs mb-3 font-semibold text-gray-400">
                    <span className="uppercase tracking-wider">Pitch (Coming Soon)</span>
                    <span className="text-accent font-mono bg-accent/10 px-2 py-0.5 rounded text-[10px]">{pitch > 0 ? '+' : ''}{pitch}</span>
                  </div>
                  <input 
                    type="range" min="-20" max="20" step="1" value={pitch} disabled
                    className="w-full h-1.5 bg-gray-800/80 rounded-lg appearance-none cursor-not-allowed accent-accent"
                  />
                </div>
                
                <div className="opacity-60 cursor-not-allowed">
                  <div className="flex justify-between text-xs mb-3 font-semibold text-gray-400">
                    <span className="uppercase tracking-wider">Volume (Coming Soon)</span>
                    <span className="text-blue-400 font-mono bg-blue-400/10 px-2 py-0.5 rounded text-[10px]">{volume}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="200" step="10" value={volume} disabled
                    className="w-full h-1.5 bg-gray-800/80 rounded-lg appearance-none cursor-not-allowed accent-blue-400"
                  />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }} 
                  animate={{ opacity: 1, y: 0, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-start gap-3 backdrop-blur-md shadow-lg"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 drop-shadow-[0_0_8px_rgba(248,113,113,0.5)]" />
                  <p className="text-sm font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !text.trim()}
              className={cn(
                "w-full py-4.5 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all duration-300 relative overflow-hidden group shadow-lg",
                isLoading 
                  ? "bg-gray-800/50 cursor-not-allowed border border-white/5 text-gray-400" 
                  : "bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_30px_rgba(139,92,246,0.6)] active:scale-[0.98] border border-white/10 hover:border-white/20"
              )}
            >
              {/* Shine effect */}
              {!isLoading && (
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
              )}
              
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{loadingStatus}</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 drop-shadow-md" />
                  <span className="text-[15px] tracking-wide">Synthesize Audio</span>
                </>
              )}
            </button>
          </section>
        </div>
      </div>

      {/* Right Sidebar: Recent Generations */}
      <aside className="w-full lg:w-80 xl:w-96 glass-panel rounded-3xl p-6 flex flex-col flex-shrink-0 h-[800px] lg:h-auto border-l-0 lg:border-l border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-[50px] pointer-events-none" />
        
        <h2 className="text-sm font-bold mb-5 flex items-center gap-2 text-gray-200 uppercase tracking-wider relative z-10">
          <History className="w-4 h-4 text-primary" />
          Recent Output
        </h2>
        
        <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-3 relative z-10">
          <AnimatePresence>
            {history.slice(0, 10).map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "p-4 rounded-2xl border transition-all duration-300 cursor-pointer group/card",
                  currentAudio === item.audio_url 
                    ? "bg-primary/10 border-primary/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]" 
                    : "bg-black/40 border-white/5 hover:bg-white/5 hover:border-white/10"
                )}
                onClick={() => playAudio(item.audio_url)}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[9px] font-extrabold text-primary bg-primary/10 px-2 py-1 rounded uppercase tracking-widest border border-primary/20">
                    {item.voice_name}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-gray-500 font-mono font-medium">
                      {(item.duration / 1000).toFixed(1)}s
                    </span>
                    <a 
                      href={item.audio_url} 
                      download 
                      onClick={e => e.stopPropagation()}
                      className="text-gray-500 hover:text-white transition-colors bg-white/5 p-1.5 rounded-lg hover:bg-white/10"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <p className="text-[13px] text-gray-300 line-clamp-3 leading-relaxed font-medium opacity-80 group-hover/card:opacity-100 transition-opacity">
                  {item.text}
                </p>
                
                {currentAudio === item.audio_url && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                    animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                    className="flex items-center gap-3 bg-black/60 p-2.5 rounded-xl border border-white/5"
                  >
                    <button 
                      onClick={(e) => { e.stopPropagation(); playAudio(item.audio_url); }}
                      className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shrink-0 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/30"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>
                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-100 ease-linear relative"
                        style={{ width: `${progress}%` }}
                      >
                         <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_1s_infinite]" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          
          {history.length === 0 && (
            <div className="text-center text-gray-500 text-sm py-12 flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                <History className="w-8 h-8 opacity-20" />
              </div>
              <span className="font-medium">No audio generated yet</span>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
