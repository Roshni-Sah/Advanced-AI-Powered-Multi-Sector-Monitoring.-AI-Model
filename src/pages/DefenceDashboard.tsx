import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import socket from '@/utils/socket';
import { 
  Shield, 
  AlertTriangle, 
  AlertCircle,
  Radio, 
  Camera, 
  Lock, 
  Unlock, 
  Activity,
  MessageSquare,
  Send,
  Loader2,
  Video,
  Upload,
  FileText,
  X,
  Download,
  Link,
  Info
} from 'lucide-react';
import { useSystemStore } from '@/store/useStore';
import { chatWithAI, generateVeoVideo, pollVeoOperation, fetchVeoVideo, generateSystemReport } from '@/services/aiService';
import { cn } from '@/utils/cn';

import { MapsIntelligence } from '@/components/MapsIntelligence';

const Radar = ({ onBlipClick }: { onBlipClick?: (blip: any) => void }) => {
  const [blips, setBlips] = useState<{ id: number; x: number; y: number; color: string; delay: number; source: string; time: string; severity: string }[]>([]);
  const [selectedBlip, setSelectedBlip] = useState<any>(null);

  useEffect(() => {
    const generateBlips = () => {
      const sources = ['SIGINT_ALPHA', 'RADAR_ARRAY', 'BORDER_SENSOR', 'THERMAL_CAM_4', 'DRONE_PATROL'];
      const newBlips = Array.from({ length: 5 }).map((_, i) => {
        const x = Math.random() * 80 + 10; // 10% to 90%
        const y = Math.random() * 80 + 10;
        const dist = Math.sqrt(Math.pow(x - 50, 2) + Math.pow(y - 50, 2));
        const color = dist < 20 ? '#ef4444' : dist < 40 ? '#f59e0b' : '#06b6d4';
        const severity = dist < 20 ? 'HIGH' : dist < 40 ? 'MEDIUM' : 'LOW';
        return { 
          id: i, 
          x, 
          y, 
          color, 
          delay: Math.random() * 2,
          source: sources[Math.floor(Math.random() * sources.length)],
          time: new Date().toLocaleTimeString(),
          severity
        };
      });
      setBlips(newBlips);
    };

    generateBlips();
    const interval = setInterval(generateBlips, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full aspect-square bg-black rounded-full border border-cyan-500/30 overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-px bg-cyan-500/20" />
        <div className="h-full w-px bg-cyan-500/20" />
        <div className="w-3/4 h-3/4 border border-cyan-500/20 rounded-full" />
        <div className="w-1/2 h-1/2 border border-cyan-500/20 rounded-full" />
        <div className="w-1/4 h-1/4 border border-cyan-500/20 rounded-full" />
      </div>
      
      {/* Sweep */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 origin-center bg-gradient-to-tr from-cyan-500/20 to-transparent z-10"
        style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }}
      />

      {/* Sweep Line */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] origin-left -translate-y-1/2 z-20"
      />

      {/* Dynamic Blips */}
      <AnimatePresence>
        {blips.map((blip) => (
          <motion.div
            key={`${blip.id}-${blip.x}-${blip.y}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0.5, 1.2, 1, 0.8],
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ 
              duration: 4, 
              delay: blip.delay,
              times: [0, 0.2, 0.8, 1],
              repeat: Infinity,
              repeatDelay: 2
            }}
            className="absolute w-3 h-3 rounded-full cursor-pointer z-30"
            style={{ 
              left: `${blip.x}%`, 
              top: `${blip.y}%`, 
              backgroundColor: blip.color,
              boxShadow: `0 0 10px ${blip.color}`
            }}
            onClick={() => {
              setSelectedBlip(blip);
              onBlipClick?.(blip);
            }}
          >
            <motion.div 
              animate={{ scale: [1, 2], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-full border border-white"
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Blip Detail Overlay */}
      <AnimatePresence>
        {selectedBlip && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 right-4 p-3 bg-black/80 backdrop-blur-md border border-cyan-500/50 rounded-lg z-40"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Signal Details</span>
              </div>
              <button onClick={() => setSelectedBlip(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="text-gray-500 block uppercase">Source</span>
                <span className="text-cyan-400 font-mono">{selectedBlip.source}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase">Time</span>
                <span className="text-white font-mono">{selectedBlip.time}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase">Severity</span>
                <span className={cn(
                  "font-bold",
                  selectedBlip.severity === 'HIGH' ? "text-red-500" : selectedBlip.severity === 'MEDIUM' ? "text-amber-500" : "text-cyan-500"
                )}>{selectedBlip.severity}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase">Status</span>
                <span className="text-green-400">TRACKING</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CameraGrid = () => {
  const [cameras, setCameras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [driveStatus, setDriveStatus] = useState<any>({ status: 'MOCK_DATA' });
  const [isConnecting, setIsConnecting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dataRes, statusRes] = await Promise.all([
        fetch('/api/defence-data'),
        fetch('/api/drive-status')
      ]);
      const data = await dataRes.json();
      const status = await statusRes.json();
      setCameras(data);
      setDriveStatus(status);
    } catch (error) {
      console.error('Failed to fetch defence data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const res = await fetch('/api/auth/google/url');
      const { url } = await res.json();
      window.open(url, 'google_auth', 'width=600,height=700');
    } catch (err) {
      console.error('Failed to get auth URL:', err);
    } finally {
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Poll for status updates
    const statusInterval = setInterval(async () => {
      try {
        const res = await fetch('/api/drive-status');
        const status = await res.json();
        setDriveStatus(status);
      } catch (err) {
        console.error('Failed to poll drive status:', err);
      }
    }, 5000);

    // Listen for auth success
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'OAUTH_AUTH_SUCCESS') {
        fetchData();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(statusInterval);
    };
  }, []);

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-cyan-400" /></div>;

  const isDriveConfigured = driveStatus.status === 'IDLE' || driveStatus.status === 'SYNCING';

  return (
    <div className="space-y-4">
      <div className="px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-1 bg-white/5 rounded-lg border border-white/10 group/status relative cursor-help">
            <div className={cn(
              "w-2 h-2 rounded-full", 
              isDriveConfigured ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" : 
              driveStatus.status === 'ERROR' ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" :
              "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]",
              driveStatus.status === 'SYNCING' && "animate-pulse"
            )} />
            <span className="text-[9px] font-black uppercase tracking-widest text-white/60">
              DRIVE: {driveStatus.status === 'ERROR' ? `ERROR: ${driveStatus.message?.split(':')[0] || 'FAILURE'}` : driveStatus.status.replace('_', ' ')}
            </span>

            {/* Tooltip */}
            <div className="absolute bottom-full left-0 mb-2 w-64 p-4 bg-black/95 border border-white/10 rounded-xl shadow-2xl opacity-0 group-hover/status:opacity-100 transition-all duration-200 pointer-events-none z-50 translate-y-2 group-hover:translate-y-0 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Uplink Intelligence</div>
                <div className={cn(
                  "text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border",
                  isDriveConfigured ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" : 
                  driveStatus.status === 'ERROR' ? "text-red-400 border-red-500/20 bg-red-500/5" :
                  "text-amber-400 border-amber-500/20 bg-amber-500/5"
                )}>
                  {driveStatus.status}
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <div className="text-[8px] text-white/20 font-black uppercase tracking-widest mb-1">Status_Report</div>
                  <div className="text-[10px] text-gray-300 leading-relaxed font-medium font-mono">
                    {driveStatus.message || "Awaiting system diagnostics..."}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
                  <div>
                    <div className="text-[8px] text-white/20 font-black uppercase tracking-widest mb-1">Last_Sync</div>
                    <div className="text-[9px] text-cyan-400 font-mono font-bold">
                      {driveStatus.lastSync ? new Date(driveStatus.lastSync).toLocaleTimeString() : "NEVER"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[8px] text-white/20 font-black uppercase tracking-widest mb-1">Signal_Strength</div>
                    <div className="text-[9px] text-emerald-400 font-mono font-bold">
                      {isDriveConfigured ? "98.4% (STABLE)" : "0.0% (OFFLINE)"}
                    </div>
                  </div>
                </div>

                {driveStatus.status === 'ERROR' && (
                  <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="text-[8px] text-red-400 font-black uppercase tracking-widest mb-1 flex items-center gap-1">
                      <ShieldAlert className="w-2 h-2" /> CRITICAL_FAILURE
                    </div>
                    <div className="text-[9px] text-red-300/80 font-mono leading-tight">
                      System encountered an unrecoverable error during the last uplink attempt. Check credentials.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <button 
            onClick={fetchData}
            className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded text-[9px] font-black text-cyan-400 hover:bg-cyan-500/20 transition-all uppercase tracking-widest flex items-center gap-2"
            title="Refresh Feed"
          >
            <Activity className="w-3 h-3" />
            REFRESH
          </button>
        </div>
        {!isDriveConfigured && driveStatus.status !== 'ERROR' ? (
          <button 
            onClick={handleConnect}
            disabled={isConnecting}
            className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded text-[9px] font-black text-cyan-400 hover:bg-cyan-500/20 transition-all uppercase tracking-widest flex items-center gap-2"
          >
            {isConnecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Link className="w-3 h-3" />}
            CONNECT DRIVE
          </button>
        ) : (
          <span className="text-[9px] font-bold text-emerald-500/60 italic">Live synchronization active</span>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 pt-0">
        {cameras.map((cam) => (
          <div key={cam.id} className="relative group overflow-hidden rounded-lg border border-white/10 bg-black">
            <img 
              src={cam.url} 
              alt={cam.zone} 
              className="w-full aspect-video object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-2 left-2 flex items-center gap-2">
              <div className="px-2 py-0.5 bg-red-600 text-[10px] font-bold text-white rounded flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> LIVE
              </div>
              <div className="px-2 py-0.5 bg-black/60 backdrop-blur-md text-[10px] font-bold text-white rounded">
                CAM-{cam.id.toString().padStart(2, '0')}
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent">
              <div className="text-[10px] text-gray-300 font-bold uppercase tracking-wider">{cam.zone}</div>
              <div className={cn(
                "text-[9px] font-bold",
                cam.threat === 'HIGH' ? "text-red-500" : cam.threat === 'MEDIUM' ? "text-amber-500" : "text-cyan-500"
              )}>
                THREAT: {cam.threat}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChatBot = () => {
  const [messages, setMessages] = useState<any[]>(() => {
    const saved = localStorage.getItem('sentrix_chat_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('sentrix_chat_history', JSON.stringify(messages));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithAI(input);
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Error connecting to SENTRIX Core." }]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem('sentrix_chat_history');
  };

  return (
    <div className="flex flex-col h-full bg-black/40 border border-white/10 rounded-xl overflow-hidden">
      <div className="p-3 bg-white/5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-widest">SENTRIX AI Assistant</span>
        </div>
        {messages.length > 0 && (
          <button 
            onClick={clearHistory}
            className="text-[9px] font-black text-white/20 hover:text-white/60 transition-colors uppercase tracking-widest"
          >
            Clear
          </button>
        )}
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={cn(
            "max-w-[80%] p-3 rounded-lg text-xs leading-relaxed",
            msg.role === 'user' ? "ml-auto bg-cyan-500/10 text-cyan-100 border border-cyan-500/20" : "mr-auto bg-white/5 text-gray-300 border border-white/10"
          )}>
            {msg.content}
          </div>
        ))}
        {loading && <div className="text-cyan-400 animate-pulse text-[10px]">Processing...</div>}
      </div>
      <div className="p-3 border-t border-white/10 flex gap-2">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask SENTRIX..."
          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-xs focus:outline-none focus:border-cyan-500"
        />
        <button onClick={handleSend} className="p-2 bg-cyan-500 text-black rounded hover:bg-cyan-400">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const VeoGenerator = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(f);
    }
  };

  const handleGenerate = async () => {
    if (!preview) return;

    // Check for API key selection for Veo
    if (typeof window !== 'undefined' && (window as any).aistudio) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        // After opening, we assume success as per guidelines race condition note
      }
    }

    setGenerating(true);
    try {
      const base64 = preview.split(',')[1];
      const op = await generateVeoVideo(base64, "Animate this tactical surveillance feed with dynamic motion");
      
      const finishedOp = await pollVeoOperation(op);
      const downloadLink = finishedOp.response?.generatedVideos?.[0]?.video?.uri;
      
      if (downloadLink) {
        const url = await fetchVeoVideo(downloadLink);
        setVideoUrl(url);
      }
    } catch (err) {
      console.error(err);
      alert("Tactical video generation failed. Check console for details.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
        <Video className="w-4 h-4" /> Veo Tactical Animation
      </div>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="aspect-video border-2 border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500/50 transition-colors overflow-hidden"
      >
        {preview ? (
          <img src={preview} className="w-full h-full object-cover" />
        ) : (
          <>
            <Upload className="w-8 h-8 text-gray-500 mb-2" />
            <span className="text-[10px] text-gray-500">Upload tactical image</span>
          </>
        )}
      </div>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
      
      <button 
        onClick={handleGenerate}
        disabled={!preview || generating}
        className="w-full py-2 bg-cyan-500 text-black font-bold rounded text-xs disabled:opacity-50"
      >
        {generating ? "GENERATING..." : "GENERATE TACTICAL VIDEO"}
      </button>

      {videoUrl && (
        <div className="mt-4">
          <video src={videoUrl} controls className="w-full rounded-lg border border-white/10" />
        </div>
      )}
    </div>
  );
};

export const DefenceDashboard = () => {
  const { 
    threatLevel, 
    setThreatLevel, 
    isLockdown, 
    toggleLockdown, 
    alerts, 
    addAlert, 
    clearAlerts,
    setGasLevel
  } = useSystemStore();

  const [booting, setBooting] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [showDismissConfirm, setShowDismissConfirm] = useState(false);
  const [highlightedAlertId, setHighlightedAlertId] = useState<string | null>(null);

  useEffect(() => {
    if (booting) return;
    
    const interval = setInterval(() => {
      const types: ('info' | 'warning' | 'critical')[] = ['info', 'warning', 'critical'];
      const sources = ['RADAR_ARRAY', 'SIGINT_ALPHA', 'CAM_FEED_04', 'PERIMETER_SENSORS', 'CORE_KERNEL'];
      const messages = [
        'Motion detected in sector 7',
        'Signal integrity fluctuating',
        'Unauthorized access attempt blocked',
        'System check: All systems nominal',
        'Low power mode detected in sensor 12'
      ];
      
      const type = types[Math.floor(Math.random() * types.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const message = messages[Math.floor(Math.random() * messages.length)];
      const severity = type === 'critical' ? Math.floor(Math.random() * 3) + 8 : type === 'warning' ? Math.floor(Math.random() * 3) + 4 : Math.floor(Math.random() * 3) + 1;
      
      addAlert(message, type, source, severity);
    }, 45000); // Add alert every 45s
    
    return () => clearInterval(interval);
  }, [booting, addAlert]);

  const generateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const activeAlerts = alerts.slice(0, 10).map(a => 
        `[${a.time}] ${a.type.toUpperCase()} | SRC: ${a.source} | SEV: ${a.severity}/10: ${a.message}`
      ).join('; ');

      const context = `
        SECTOR: DEFENCE_CORE_ALPHA
        STATUS: ${isLockdown ? 'CRITICAL_LOCKDOWN' : 'OPERATIONAL'}
        THREAT_LEVEL: ${threatLevel}
        ACTIVE_ALERTS: ${activeAlerts}
        RADAR_STATUS: 5 active blips, 98.4% signal integrity
        TELEMETRY: 99.99% uptime, 0.02% gas levels (NOMINAL)
        SYSTEM_TIME: ${new Date().toISOString()}
      `;
      
      const aiReport = await generateSystemReport('DEFENCE', context);
      
      if (aiReport) {
        setReport(aiReport);
      } else {
        const fallbackContent = `
SENTRIX TACTICAL REPORT (FALLBACK)
==================================
TIMESTAMP: ${new Date().toLocaleString()}
SECTOR: DEFENCE_CORE_ALPHA
STATUS: ${isLockdown ? 'CRITICAL_LOCKDOWN' : 'OPERATIONAL'}
THREAT_LEVEL: ${threatLevel}

ACTIVE ALERTS:
${alerts.slice(0, 5).map(a => `- [${a.time}] ${a.type.toUpperCase()} | SOURCE: ${a.source} | SEVERITY: ${a.severity}/10: ${a.message}`).join('\n')}

RADAR ANALYSIS:
- Perimeter: SECURE
- Signal Integrity: 98.4%
- Active Blips Detected: 5

SYSTEM TELEMETRY:
- Uptime: 99.99%
- Gas Levels: 0.02% (NOMINAL)
- Camera Feeds: 6/6 ACTIVE

END OF REPORT
        `;
        setReport(fallbackContent);
      }
    } catch (error) {
      console.error("Report generation failed:", error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (booting) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[100]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-cyan-400 font-mono text-xl mb-4"
        >
          INITIALIZING SENTRIX DEFENCE CORE...
        </motion.div>
        <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2 }}
            className="h-full bg-cyan-500"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-mono selection:bg-cyan-500 selection:text-black pb-20 lg:pb-0">
      {/* Top Bar */}
      <div className="h-16 lg:h-12 border-b border-white/10 bg-black/80 backdrop-blur-md flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40">
        <div className="flex items-center gap-4 lg:gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span className="font-black tracking-tighter text-sm lg:text-lg uppercase italic">SENTRIX // DEFENCE</span>
          </div>
          <div className="hidden md:block h-4 w-px bg-white/20" />
          <div className="hidden md:flex items-center gap-4">
            <div className="text-[10px] text-gray-400">STATUS: <span className="text-cyan-400">OPERATIONAL</span></div>
            <div className="text-[10px] text-gray-400">UPTIME: <span className="text-cyan-400">99.99%</span></div>
          </div>
        </div>
        <div className="flex items-center gap-3 lg:gap-6">
          <button 
            onClick={generateReport}
            disabled={isGeneratingReport}
            className="flex items-center gap-2 px-3 lg:px-4 py-1.5 bg-cyan-500 text-black rounded-lg text-[10px] font-black hover:bg-cyan-400 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(6,182,212,0.3)] uppercase tracking-widest"
          >
            {isGeneratingReport ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isGeneratingReport ? "GENERATING..." : "GENERATE REPORT"}</span>
            <span className="sm:hidden">{isGeneratingReport ? "..." : "REPORT"}</span>
          </button>
          <div className="hidden lg:block text-[10px] text-gray-400">TIME: <span className="text-white">{new Date().toLocaleTimeString()}</span></div>
          <div className={cn(
            "px-2 lg:px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest",
            threatLevel === 'HIGH' ? "bg-red-600 animate-pulse" : threatLevel === 'MEDIUM' ? "bg-amber-600" : "bg-cyan-600"
          )}>
            {threatLevel}
          </div>
        </div>
      </div>

      <div className="p-4 lg:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-6 max-w-[1600px] mx-auto">
        {/* Left Column: Radar & Controls */}
        <div className="lg:col-span-3 space-y-4 lg:space-y-6">
          <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-4">
            <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] flex items-center gap-2">
              <Radio className="w-3 h-3 text-cyan-400" /> Perimeter Radar
            </div>
            <Radar onBlipClick={(blip) => {
              const matchingAlert = alerts.find(a => 
                a.source === blip.source && 
                ((blip.severity === 'HIGH' && a.severity >= 8) ||
                 (blip.severity === 'MEDIUM' && a.severity >= 4 && a.severity < 8) ||
                 (blip.severity === 'LOW' && a.severity < 4))
              );
              if (matchingAlert) {
                setHighlightedAlertId(matchingAlert.id);
                const element = document.getElementById(`alert-${matchingAlert.id}`);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                setTimeout(() => setHighlightedAlertId(null), 3000);
              }
            }} />
          </div>

          <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-6">
            <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">System Controls</div>
            <button 
              onClick={toggleLockdown}
              className={cn(
                "w-full py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all duration-500 uppercase tracking-widest text-xs",
                isLockdown 
                  ? "bg-red-600 text-white shadow-[0_0_40px_rgba(220,38,38,0.4)]" 
                  : "bg-white/5 border border-white/10 text-white hover:bg-white/10"
              )}
            >
              {isLockdown ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
              {isLockdown ? "LOCKDOWN ACTIVE" : "INITIATE LOCKDOWN"}
            </button>
            
            <div className="p-5 bg-white/[0.03] border border-white/5 rounded-2xl group hover:border-cyan-500/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">GAS LEVELS</span>
                <Activity className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-black text-emerald-400 italic tracking-tighter">0.02%</div>
              <div className="text-[9px] font-black text-emerald-500/40 mt-1 uppercase tracking-widest">NOMINAL RANGE</div>
            </div>
          </div>

          <VeoGenerator />
        </div>

        {/* Center Column: Camera Grid */}
        <div className="lg:col-span-6 space-y-4 lg:space-y-6">
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
              <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] flex items-center gap-2">
                <Camera className="w-3 h-3 text-cyan-400" /> Live Surveillance Feeds
              </div>
              <div className="flex gap-2">
                <button className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"><Video className="w-4 h-4" /></button>
              </div>
            </div>
            <CameraGrid />
          </div>
        </div>

        {/* Right Column: Alerts & AI */}
        <div className="lg:col-span-3 space-y-4 lg:space-y-6">
          <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-6 h-[400px] flex flex-col">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 text-amber-400" /> Tactical Alerts
              </div>
              {alerts.length > 0 && (
                <button 
                  onClick={() => setShowDismissConfirm(true)}
                  className="text-[9px] font-black text-red-500/60 hover:text-red-500 transition-colors uppercase tracking-widest"
                >
                  Dismiss All
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {alerts.map((alert) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={alert.id}
                  id={`alert-${alert.id}`}
                  className={cn(
                    "p-4 rounded-xl border text-[10px] leading-relaxed transition-all hover:scale-[1.02] relative overflow-hidden",
                    alert.id === highlightedAlertId && "ring-2 ring-cyan-500 ring-offset-2 ring-offset-black scale-[1.05] z-10 bg-cyan-500/20",
                    alert.type === 'critical' ? "bg-red-500/10 border-red-500/30 text-red-100 border-l-4 border-l-red-500" :
                    alert.type === 'warning' ? "bg-amber-500/10 border-amber-500/30 text-amber-100 border-l-4 border-l-amber-500" :
                    "bg-cyan-500/10 border-cyan-500/30 text-cyan-100 border-l-4 border-l-cyan-500"
                  )}
                >
                  <div className="flex justify-between mb-2">
                    <span className={cn(
                      "font-black uppercase tracking-widest flex items-center gap-1.5",
                      alert.type === 'critical' ? "text-red-400" : alert.type === 'warning' ? "text-amber-400" : "text-cyan-400"
                    )}>
                      {alert.type === 'critical' ? <AlertTriangle className="w-3.5 h-3.5" /> : 
                       alert.type === 'warning' ? <AlertCircle className="w-3.5 h-3.5" /> : 
                       <Info className="w-3.5 h-3.5" />}
                      {alert.type === 'critical' ? 'HIGH SEVERITY' : alert.type === 'warning' ? 'MEDIUM SEVERITY' : 'LOW SEVERITY'}
                    </span>
                    <span className="opacity-40 font-bold tabular-nums">{alert.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2 opacity-40 font-bold uppercase tracking-tighter">
                    <span>SRC: {alert.source}</span>
                    <span>•</span>
                    <span>LVL: {alert.severity}/10</span>
                  </div>
                  <p className="font-medium opacity-80">{alert.message}</p>
                </motion.div>
              ))}
            </div>
          </div>
          
          <div className="h-[400px]">
            <ChatBot />
          </div>

          <div className="h-[400px]">
            <MapsIntelligence sector="DEFENCE" />
          </div>
        </div>
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {report && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-2xl bg-[#0a0a0a] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.2)] print-only"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 no-print">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-black tracking-widest uppercase">Tactical Intelligence Report</span>
                </div>
                <button onClick={() => setReport(null)} className="p-1 hover:bg-white/10 rounded transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-8 font-mono text-[11px] leading-relaxed text-cyan-50 whitespace-pre-wrap bg-black/40 max-h-[70vh] overflow-y-auto">
                {report}
              </div>
              <div className="p-4 border-t border-white/10 bg-white/5 flex justify-end gap-3 flex-wrap no-print">
                <button 
                  onClick={() => {
                    const doc = new jsPDF();
                    const splitText = doc.splitTextToSize(report || '', 180);
                    doc.setFont("courier", "normal");
                    doc.setFontSize(10);
                    doc.text(splitText, 15, 20);
                    doc.save(`SENTRIX_TACTICAL_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.pdf`);
                  }}
                  className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded text-[10px] font-bold text-cyan-400 hover:bg-cyan-500/20 transition-all flex items-center gap-2"
                >
                  <Download className="w-3 h-3" /> DOWNLOAD PDF
                </button>
                <button 
                  onClick={() => {
                    const blob = new Blob([report || ''], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `SENTRIX_TACTICAL_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded text-[10px] font-bold hover:bg-white/10 transition-all flex items-center gap-2"
                >
                  <Upload className="w-3 h-3 rotate-180" /> DOWNLOAD TXT
                </button>
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded text-[10px] font-bold hover:bg-white/10 transition-all"
                >
                  PRINT HARDCOPY
                </button>
                <button 
                  onClick={() => setReport(null)}
                  className="px-4 py-2 bg-cyan-500 text-black rounded text-[10px] font-bold hover:bg-cyan-400 transition-all"
                >
                  ACKNOWLEDGE & CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dismiss All Confirmation Modal */}
      <AnimatePresence>
        {showDismissConfirm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-[#0a0a0a] border border-red-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(220,38,38,0.2)]"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white">Confirm Mass Dismissal</h3>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-tighter">This action will clear all tactical alerts from the active buffer.</p>
                  </div>
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowDismissConfirm(false)}
                    className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black hover:bg-white/10 transition-all uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      clearAlerts();
                      setShowDismissConfirm(false);
                    }}
                    className="flex-1 py-3 bg-red-600 text-white rounded-xl text-[10px] font-black hover:bg-red-500 transition-all uppercase tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.3)]"
                  >
                    Confirm Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
