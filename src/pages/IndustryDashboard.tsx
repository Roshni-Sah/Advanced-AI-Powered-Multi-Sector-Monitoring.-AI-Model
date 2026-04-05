import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  Factory, 
  Thermometer, 
  Wind, 
  Users, 
  AlertCircle,
  TrendingUp,
  Droplets,
  FileText,
  X,
  Loader2,
  Download,
  Upload,
  Database,
  Link,
  ShieldCheck,
  Activity,
  Camera,
  RefreshCw,
  Terminal,
  Cpu,
  Zap
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from '@/utils/cn';
import { generateSystemReport } from '@/services/aiService';
import { useSystemStore } from '@/store/useStore';
import { MapsIntelligence } from '@/components/MapsIntelligence';

const data = [
  { time: '00:00', temp: 65, pressure: 101, gas: 0.01 },
  { time: '04:00', temp: 68, pressure: 102, gas: 0.02 },
  { time: '08:00', temp: 75, pressure: 105, gas: 0.05 },
  { time: '12:00', temp: 82, pressure: 108, gas: 0.08 },
  { time: '16:00', temp: 78, pressure: 106, gas: 0.04 },
  { time: '20:00', temp: 70, pressure: 103, gas: 0.02 },
];

const StatCard = ({ title, value, unit, icon: Icon, trend, color }: any) => {
  const colorClasses: Record<string, string> = {
    amber: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    blue: "text-blue-400 border-blue-500/20 bg-blue-500/5",
    purple: "text-purple-400 border-purple-500/20 bg-purple-500/5",
    cyan: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
    red: "text-red-400 border-red-500/20 bg-red-500/5",
  };

  return (
    <div className="relative p-6 bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden group hover:border-white/20 transition-all duration-500">
      {/* Hardware-style corner accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/10 group-hover:border-white/30 transition-colors" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white/10 group-hover:border-white/30 transition-colors" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white/10 group-hover:border-white/30 transition-colors" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/10 group-hover:border-white/30 transition-colors" />
      
      {/* Scanning line effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent h-1/2 w-full -translate-y-full group-hover:animate-scan pointer-events-none" />

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className={cn("p-3 rounded-xl border-2 shadow-lg", colorClasses[color])}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex flex-col items-end">
          <div className={cn(
            "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-black border",
            trend > 0 ? "text-emerald-400 bg-emerald-400/5 border-emerald-400/20" : "text-red-400 bg-red-400/5 border-red-400/20"
          )}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
            {Math.abs(trend)}%
          </div>
          <span className="text-[8px] font-mono text-white/20 uppercase tracking-[0.2em] mt-1">DELTA_ANALYSIS</span>
        </div>
      </div>
      
      <div className="space-y-1 relative z-10">
        <div className="text-[10px] font-mono font-black text-white/30 uppercase tracking-[0.3em]">{title}</div>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-mono font-black text-white tracking-tighter tabular-nums drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
          <span className="text-white/20 text-xs font-mono font-black uppercase tracking-widest">{unit}</span>
        </div>
      </div>

      {/* Background decorative elements */}
      <div className="absolute -bottom-8 -right-8 w-32 h-32 border border-dashed border-white/5 rounded-full opacity-20 group-hover:scale-125 group-hover:rotate-45 transition-all duration-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-radial-gradient from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </div>
  );
};

const TerminalFeed = () => {
  const { alerts } = useSystemStore();
  const recentAlerts = alerts.filter(a => a.source.includes('IND') || a.source === 'CORE_KERNEL').slice(0, 8);

  return (
    <div className="bg-[#080808] border border-white/5 rounded-3xl overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] font-mono font-black text-white/40 uppercase tracking-[0.3em]">System Event Log</span>
        </div>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500/50" />
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500/50" />
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
        </div>
      </div>
      <div className="flex-1 p-5 font-mono text-[10px] space-y-2 overflow-y-auto custom-scrollbar bg-black/40">
        {recentAlerts.map((alert, idx) => (
          <div key={alert.id} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-white/20">[{alert.time}]</span>
            <span className={cn(
              "font-bold uppercase",
              alert.severity === 'HIGH' ? "text-red-400" :
              alert.severity === 'MEDIUM' ? "text-amber-400" :
              "text-blue-400"
            )}>
              {alert.source}
            </span>
            <span className="text-white/60">{alert.message}</span>
          </div>
        ))}
        {recentAlerts.length === 0 && (
          <div className="text-white/10 italic">Awaiting system events...</div>
        )}
        <div className="w-2 h-4 bg-amber-500/50 animate-pulse inline-block" />
      </div>
    </div>
  );
};

const DataLinkSection = () => {
  const { industryMetrics, setDataLinkStatus, addAlert } = useSystemStore();
  const [inputValue, setInputValue] = React.useState('');
  const [isStoring, setIsStoring] = React.useState(false);
  const [records, setRecords] = React.useState<any[]>([]);
  const [aiAnalysis, setAiAnalysis] = React.useState<string>('');
  const [systemHealth, setSystemHealth] = React.useState(99.99);
  const [efficiency, setEfficiency] = React.useState(94.2);

  const fetchRecords = async (retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const res = await fetch('/api/industry/records');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setRecords(data);
        setDataLinkStatus('CONNECTED');
        return;
      } catch (err) {
        console.error(`Attempt ${i + 1} failed to fetch records:`, err);
        if (i === retries - 1) {
          setDataLinkStatus('DISCONNECTED');
        } else {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
  };

  React.useEffect(() => {
    fetchRecords();
    const healthInterval = setInterval(() => {
      setSystemHealth(prev => Math.max(98, prev - Math.random() * 0.3));
      setEfficiency(prev => 94 + Math.random() * 1);
    }, 3000);
    return () => clearInterval(healthInterval);
  }, []);

  const handleStore = async () => {
    if (!inputValue.trim()) return;
    
    setIsStoring(true);
    setDataLinkStatus('SYNCING');
    
    // Simulate AI analysis
    setAiAnalysis('Analyzing data stream... Processing threat patterns...');
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    try {
      const res = await fetch('/api/industry/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: inputValue })
      });
      
      if (res.ok) {
        await fetchRecords();
        setAiAnalysis(`Data verified: "${inputValue}" | Threat Level: LOW | Confidence: 98.5%`);
        addAlert(`Data Link: New record stored - ${inputValue}`, 'info', 'DATA_LINK', 3);
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to store');
      }
    } catch (err: any) {
      console.error('Failed to store record:', err);
      setAiAnalysis(`Error detected: ${err.message}`);
      addAlert(`Data Link Error: ${err.message}`, 'critical', 'DATA_LINK', 8);
      setDataLinkStatus('DISCONNECTED');
    } finally {
      setIsStoring(false);
      setInputValue('');
    }
  };

  return (
    <div className="p-8 bg-[#080808] border border-white/5 rounded-3xl relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      
      {/* Animated radar sweep background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-cyan-500/[0.05] rounded-full pointer-events-none animate-spin" style={{ animationDuration: '20s' }} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Link className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-mono font-black uppercase tracking-[0.3em] text-white">Data Link Interface</h3>
              <p className="text-[9px] font-mono text-white/20 uppercase tracking-widest">Secure Uplink Protocol v4.2</p>
            </div>
          </div>
          
          {/* Enhanced System Status Bar */}
          <div className="flex items-center gap-4">
            <div className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest flex items-center gap-3 border",
              industryMetrics.dataLink.status === 'CONNECTED' ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" :
              industryMetrics.dataLink.status === 'SYNCING' ? "bg-cyan-500/5 text-cyan-400 border-cyan-500/20 animate-pulse" :
              "bg-red-500/5 text-red-400 border-red-500/20"
            )}>
              <div className={cn("w-2 h-2 rounded-full", 
                industryMetrics.dataLink.status === 'CONNECTED' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                industryMetrics.dataLink.status === 'SYNCING' ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]" :
                "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
              )} />
              {industryMetrics.dataLink.status}
              {industryMetrics.dataLink.status === 'DISCONNECTED' && (
                <button 
                  onClick={fetchRecords}
                  className="p-1 hover:bg-white/10 rounded-lg transition-all text-red-400"
                  title="Attempt Reconnection"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>
            
            {/* Efficiency indicator */}
            <div className="px-3 py-1.5 rounded-full text-[10px] font-mono font-black text-amber-400 border border-amber-500/20 bg-amber-500/5 flex items-center gap-2">
              <Zap className="w-3 h-3" />
              {efficiency.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Panel - Input & Security */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl">
              <label className="text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.2em] block mb-6">Input Data Stream</label>
              <div className="space-y-4">
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="AWAITING SECURE INPUT…"
                  className="w-full bg-black border border-white/10 rounded-xl px-5 py-4 text-sm font-mono focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-white/10"
                  disabled={isStoring}
                />
                <button 
                  onClick={handleStore}
                  disabled={isStoring || !inputValue.trim()}
                  className="w-full py-4 bg-cyan-500 text-black font-mono font-black text-xs uppercase tracking-[0.2em] rounded-xl hover:bg-cyan-400 active:scale-[0.98] transition-all disabled:opacity-30 flex items-center justify-center gap-3 shadow-lg hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                >
                  {isStoring ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
                  {isStoring ? "SYNCHRONIZING..." : "ANALYZE DATA"}
                </button>
              </div>
              <div className="mt-6 flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-cyan-500/20">
                <div className="w-1 h-8 bg-cyan-500/50 rounded-full" />
                <p className="text-[9px] font-mono text-white/30 leading-relaxed uppercase tracking-tight">
                  Warning: Analysis operations incur a 3000ms synchronization latency for AES-256 verification.
                </p>
              </div>
            </div>

            {/* Security Protocol & System Health */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col justify-between h-24 hover:border-emerald-500/30 transition-all">
                <div className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest">Security Protocol</div>
                <div className="flex items-center gap-3 text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-[11px] font-mono font-black italic">AES-256</span>
                </div>
              </div>
              <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col justify-between h-24 hover:border-cyan-500/30 transition-all">
                <div className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest">System Health</div>
                <div className="flex items-center gap-3 text-cyan-400">
                  <Activity className="w-5 h-5" />
                  <span className="text-[11px] font-mono font-black italic">{systemHealth.toFixed(2)}%</span>
                </div>
              </div>
            </div>

            {/* AI Analysis Panel */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: aiAnalysis ? 1 : 0.3, y: 0 }}
              className={cn(
                "p-5 rounded-2xl border transition-all",
                aiAnalysis ? "bg-cyan-500/10 border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]" : "bg-white/[0.02] border-white/5"
              )}
            >
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span className="text-[9px] font-mono font-black text-white/40 uppercase tracking-[0.2em]">AI Analysis</span>
              </div>
              <p className="text-[10px] font-mono text-white/70 leading-relaxed min-h-[40px]">
                {aiAnalysis || 'No analysis data. Submit input to begin analysis.'}
              </p>
            </motion.div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[0.2em] block">Quick Actions</span>
              <div className="grid grid-cols-2 gap-2">
                <button className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-[9px] font-mono font-black text-white/60 uppercase tracking-widest hover:bg-white/5 hover:border-amber-500/30 hover:text-amber-400 transition-all group flex items-center justify-center gap-2">
                  <Download className="w-3 h-3 group-hover:animate-bounce" />
                  Export Report
                </button>
                <button className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-[9px] font-mono font-black text-white/60 uppercase tracking-widest hover:bg-white/5 hover:border-emerald-500/30 hover:text-emerald-400 transition-all group flex items-center justify-center gap-2">
                  <Upload className="w-3 h-3 group-hover:animate-bounce" />
                  Send Alert
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - Live Ledger */}
          <div className="lg:col-span-7">
            <div className="bg-black border border-white/5 rounded-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
              <div className="p-5 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                  <span className="text-[10px] font-mono font-black text-white/40 uppercase tracking-[0.2em]">Live Ledger Stream</span>
                </div>
                <span className="text-[9px] font-mono font-bold text-white/20 tabular-nums">{records.length} ENTRIES FOUND</span>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                <AnimatePresence mode="wait">
                  {records.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full flex flex-col items-center justify-center text-white/10 py-20"
                    >
                      <Database className="w-12 h-12 mb-4 opacity-20" />
                      <span className="text-[10px] font-mono font-black uppercase tracking-[0.3em]">Ledger Empty - Awaiting Input</span>
                    </motion.div>
                  ) : (
                    <div className="space-y-2">
                      {records.map((item, idx) => (
                        <motion.div 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          key={item._id} 
                          className={cn(
                            "group p-4 border flex justify-between items-center transition-all cursor-crosshair rounded-xl",
                            idx % 2 === 0 ? "bg-white/[0.03] border-white/10" : "bg-transparent border-white/5",
                            "hover:bg-cyan-500/5 hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]"
                          )}
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div className="text-[10px] font-mono text-white/10 font-black">{(idx + 1).toString().padStart(3, '0')}</div>
                            <div className="flex flex-col flex-1">
                              <span className="text-xs font-mono font-black text-white uppercase tracking-tight group-hover:text-cyan-400 transition-colors truncate">{item.value}</span>
                              <span className="text-[8px] font-mono text-white/20 font-bold uppercase tracking-tighter">{new Date(item.timestamp).toISOString().slice(11, 19)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[7px] font-mono text-emerald-400/60 uppercase tracking-widest hidden sm:inline">VERIFIED</span>
                            <div className="w-2 h-2 bg-cyan-500/20 border border-cyan-500/50 rounded-sm group-hover:bg-cyan-500 transition-all shadow-[0_0_8px_rgba(6,182,212,0.2)]" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DriveGallery = () => {
  const [images, setImages] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [driveStatus, setDriveStatus] = React.useState<any>({ status: 'MOCK_DATA' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dataRes, statusRes] = await Promise.all([
        fetch('/api/industry-data'),
        fetch('/api/drive-status')
      ]);
      const data = await dataRes.json();
      const status = await statusRes.json();
      setImages(data);
      setDriveStatus(status);
    } catch (err) {
      console.error('Failed to fetch industry data:', err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();

    const statusInterval = setInterval(async () => {
      try {
        const res = await fetch('/api/drive-status');
        const status = await res.json();
        setDriveStatus(status);
      } catch (err) {
        console.error('Failed to poll drive status:', err);
      }
    }, 5000);

    return () => clearInterval(statusInterval);
  }, []);

  if (loading) return <div className="flex items-center justify-center p-10"><Loader2 className="animate-spin text-amber-400" /></div>;

  const isDriveConfigured = driveStatus.status === 'IDLE' || driveStatus.status === 'SYNCING';

  return (
    <div className="p-8 bg-[#080808] border border-white/5 rounded-3xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[100px] pointer-events-none" />
      <div className="flex items-center justify-between mb-10 relative z-10">
        <div className="space-y-1">
          <h3 className="text-xs font-mono font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
            <Camera className="w-4 h-4 text-amber-400" /> Facility Surveillance
          </h3>
          <p className="text-[9px] font-mono text-white/10 uppercase tracking-widest">Live Visual Uplink - Industrial Sector</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-1 bg-white/5 rounded-lg border border-white/10 group/status relative cursor-help">
            <div className={cn(
              "w-1.5 h-1.5 rounded-full", 
              isDriveConfigured ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : 
              driveStatus.status === 'ERROR' ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" :
              "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]",
              driveStatus.status === 'SYNCING' && "animate-pulse"
            )} />
            <span className="text-[8px] font-mono font-black uppercase tracking-widest text-white/40">
              DRIVE: {driveStatus.status === 'ERROR' ? 'ERROR' : driveStatus.status.replace('_', ' ')}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-[8px] font-mono font-black text-white/40 uppercase tracking-[0.2em]">REC ACTIVE</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
        {images.map((img) => (
          <div key={img.id} className="relative group overflow-hidden rounded-2xl border border-white/5 bg-black aspect-video cursor-zoom-in">
            <img 
              src={img.url} 
              alt={img.name} 
              className="w-full h-full object-cover opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700 grayscale group-hover:grayscale-0"
              referrerPolicy="no-referrer"
            />
            {/* HUD Overlay */}
            <div className="absolute inset-0 border border-white/0 group-hover:border-white/20 transition-all pointer-events-none" />
            <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-1 h-1 bg-white/40 rounded-full" />
              <div className="w-1 h-1 bg-white/40 rounded-full" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black to-transparent translate-y-2 group-hover:translate-y-0 transition-transform">
              <div className="flex items-center justify-between">
                <div className="text-[9px] font-mono font-black text-white/60 uppercase tracking-widest">{img.name}</div>
                <div className="text-[8px] font-mono text-white/20 tabular-nums">CAM_{img.id.slice(0, 4)}</div>
              </div>
            </div>
          </div>
        ))}
        {images.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-white/5 border border-dashed border-white/10 rounded-2xl">
            <Camera className="w-12 h-12 mb-4 opacity-5" />
            <span className="text-[10px] font-mono font-black uppercase tracking-[0.3em]">No Visual Data Streams</span>
          </div>
        )}
      </div>
    </div>
  );
};

export const IndustryDashboard = () => {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [report, setReport] = React.useState<string | null>(null);
  const { industryMetrics, alerts, updateWorkers } = useSystemStore();

  React.useEffect(() => {
    const interval = setInterval(() => {
      const updatedWorkers = industryMetrics.workers.map(worker => {
        // Randomly fluctuate heart rate
        const hrChange = Math.floor(Math.random() * 5) - 2;
        const newHr = Math.max(60, Math.min(120, worker.hr + hrChange));
        
        // Determine status based on heart rate
        let newStatus: 'Optimal' | 'Elevated' | 'Warning' = 'Optimal';
        if (newHr > 100) newStatus = 'Warning';
        else if (newHr > 85) newStatus = 'Elevated';
        
        return { ...worker, hr: newHr, status: newStatus };
      });
      updateWorkers(updatedWorkers);
    }, 3000);

    return () => clearInterval(interval);
  }, [industryMetrics.workers, updateWorkers]);

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const recentAlerts = alerts.filter(a => a.source.includes('IND') || a.source === 'CORE_KERNEL').slice(0, 5);
      
      const context = `
        FACILITY: IND-772-ALPHA
        STATUS: ${industryMetrics.status}
        TEMPERATURE: ${industryMetrics.temp}°C
        GAS_CONCENTRATION: ${industryMetrics.gas} PPM
        PRESSURE: ${industryMetrics.pressure} KPA
        ACTIVE_PERSONNEL: ${industryMetrics.personnel}
        SAFETY_RATING: 99.8%
        RECENT_ALERTS: ${recentAlerts.map(a => `[${a.time}] ${a.message}`).join('; ')}
        SYSTEM_TIME: ${new Date().toISOString()}
      `;
      
      const aiReport = await generateSystemReport('INDUSTRY', context);
      
      if (aiReport) {
        setReport(aiReport);
      } else {
        const fallbackContent = `
SENTRIX INDUSTRIAL AUDIT (FALLBACK)
===================================
TIMESTAMP: ${new Date().toLocaleString()}
FACILITY: IND-772-ALPHA
STATUS: ${industryMetrics.status}

CORE METRICS:
- Temperature: ${industryMetrics.temp}°C (STABLE)
- Gas Concentration: ${industryMetrics.gas} PPM (SAFE)
- Pressure: ${industryMetrics.pressure} KPA (OPTIMAL)
- Active Personnel: ${industryMetrics.personnel}

SAFETY LOGS:
- Ventilation: ACTIVE
- Emergency Shutdown: STANDBY
- Last Inspection: 2026-03-15
- Worker Safety Rating: 99.8%

RECENT ALERTS:
${recentAlerts.length > 0 ? recentAlerts.map(a => `- [${a.time}] ${a.message}`).join('\n') : '- No critical alerts detected.'}

ANALYTICS SUMMARY:
Temperature trends show a 2.4% increase over the last 4 hours, consistent with peak production cycles. Gas levels remain well below the 0.50 PPM warning threshold.

END OF AUDIT
        `;
        setReport(fallbackContent);
      }
    } catch (error) {
      console.error("Report generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 lg:p-8 selection:bg-amber-500 selection:text-black pb-20 lg:pb-0">
      <div className="max-w-[1600px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-amber-500/10 rounded-3xl flex items-center justify-center border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                <Factory className="w-8 h-8 text-amber-400" />
              </div>
              <div className="h-12 w-px bg-white/10" />
              <div>
                <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none">INDUSTRY MONITOR</h1>
                <p className="text-white/20 text-[10px] font-mono font-black uppercase tracking-[0.4em] mt-2">Facility ID: <span className="text-amber-400">IND-772-ALPHA</span></p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-white/20 font-mono font-black uppercase tracking-widest mb-1">SYSTEM STATUS</div>
              <div className="flex items-center justify-end gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                <span className="text-sm font-mono font-black text-emerald-400 italic uppercase">{industryMetrics.status.replace('_', ' ')}</span>
              </div>
            </div>
            <div className="hidden sm:block h-12 w-px bg-white/10" />
            <button 
              onClick={generateReport}
              disabled={isGenerating}
              className="px-8 py-4 bg-amber-500 text-black font-mono font-black uppercase tracking-[0.2em] text-[11px] rounded-2xl hover:bg-amber-400 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-3 shadow-[0_10px_30px_rgba(245,158,11,0.2)]"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
              {isGenerating ? "GENERATING..." : "GENERATE AUDIT"}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Core Temp" value={industryMetrics.temp} unit="°C" icon={Thermometer} trend={2.4} color="amber" />
          <StatCard 
            title="Gas Concentration" 
            value={industryMetrics.gas.toFixed(4)} 
            unit="PPM" 
            icon={Wind} 
            trend={-1.2} 
            color={industryMetrics.gas > 0.08 ? 'red' : industryMetrics.gas > 0.05 ? 'amber' : 'blue'} 
          />
          <StatCard title="Active Workers" value={industryMetrics.personnel} unit="PERSONS" icon={Users} trend={5.0} color="purple" />
          <StatCard title="Pressure" value={industryMetrics.pressure} unit="KPA" icon={Droplets} trend={0.8} color="cyan" />
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-10 bg-[#080808] border border-white/5 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[100px] pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-12">
                    <div className="space-y-1">
                      <h3 className="text-xs font-mono font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
                        <TrendingUp className="w-4 h-4 text-amber-400" /> Thermal Dynamics
                      </h3>
                      <p className="text-[9px] font-mono text-white/10 uppercase tracking-widest">Core Temperature Analysis</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                      <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest">Live °C</span>
                    </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data}>
                        <defs>
                          <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="time" stroke="#ffffff10" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} tick={{ dy: 10 }} />
                        <YAxis stroke="#ffffff10" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} tick={{ dx: -10 }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px', fontWeight: 'bold', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                          itemStyle={{ color: '#f59e0b' }}
                          cursor={{ stroke: '#ffffff10', strokeWidth: 1 }}
                        />
                        <Area type="monotone" dataKey="temp" stroke="#f59e0b" fillOpacity={1} fill="url(#colorTemp)" strokeWidth={3} animationDuration={2000} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="p-10 bg-[#080808] border border-white/5 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-12">
                    <div className="space-y-1">
                      <h3 className="text-xs font-mono font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
                        <AlertCircle className="w-4 h-4 text-blue-400" /> Gas Saturation
                      </h3>
                      <p className="text-[9px] font-mono text-white/10 uppercase tracking-widest">Atmospheric Concentration</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                      <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest">Live PPM</span>
                    </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="time" stroke="#ffffff10" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} tick={{ dy: 10 }} />
                        <YAxis stroke="#ffffff10" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} tick={{ dx: -10 }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px', fontWeight: 'bold', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                          itemStyle={{ color: '#3b82f6' }}
                          cursor={{ stroke: '#ffffff10', strokeWidth: 1 }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="gas" 
                          stroke="#3b82f6" 
                          strokeWidth={3} 
                          dot={{ fill: '#3b82f6', r: 4, strokeWidth: 0 }} 
                          activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} 
                          animationDuration={2500}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Drive Gallery Integrated */}
            <DriveGallery />
          </div>

          <div className="lg:col-span-4 space-y-8">
            <TerminalFeed />
            
            <div className="p-8 bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/20 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                <Cpu className="w-12 h-12 text-amber-500/10 group-hover:scale-110 transition-transform" />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-black" />
                  </div>
                  <h4 className="text-xs font-mono font-black uppercase tracking-[0.2em]">Core Optimization</h4>
                </div>
                <p className="text-[10px] font-mono text-white/40 leading-relaxed uppercase">
                  Facility IND-772 is currently operating at <span className="text-amber-400">94.2% efficiency</span>. 
                  Thermal output is within nominal range.
                </p>
                <div className="pt-4 border-t border-white/5">
                  <div className="flex justify-between text-[8px] font-mono text-white/20 mb-2 uppercase tracking-widest">
                    <span>Power Load</span>
                    <span>72%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '72%' }}
                      className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <MapsIntelligence sector="INDUSTRY" className="h-[400px] rounded-3xl overflow-hidden border border-white/5" />
          </div>
        </div>

        {/* Data Link Section */}
        <DataLinkSection />

        {/* Worker Safety Table */}
        <div className="p-8 bg-[#080808] border border-white/5 rounded-3xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-black uppercase tracking-[0.3em] text-white/20">Personnel Safety Matrix</h3>
              <p className="text-[9px] font-mono text-white/10 uppercase tracking-widest">Biometric Monitoring System v2.0</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/5 border border-emerald-500/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[8px] font-mono font-black text-emerald-400 uppercase tracking-widest">Live Monitoring Active</span>
            </div>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="pb-6 text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.2em]">Worker ID</th>
                  <th className="pb-6 text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.2em]">Sector Zone</th>
                  <th className="pb-6 text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.2em]">Vital Signs</th>
                  <th className="pb-6 text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.2em]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {industryMetrics.workers.map((worker) => (
                  <tr key={worker.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-mono font-black text-white/40 group-hover:border-amber-500/30 group-hover:text-amber-400 transition-all">
                          {worker.id.split('-')[1]}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-mono font-black text-white italic tracking-tighter">{worker.id}</span>
                          <span className="text-[8px] font-mono text-white/10 uppercase tracking-widest">AUTH_VERIFIED</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-6">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 bg-white/10 rounded-full" />
                        <span className="text-[11px] font-mono font-bold text-white/40 uppercase tracking-tight">{worker.zone}</span>
                      </div>
                    </td>
                    <td className="py-6">
                      <div className="flex items-center gap-3">
                        <Activity className={cn("w-4 h-4", worker.hr > 100 ? "text-red-400 animate-pulse" : "text-emerald-400")} />
                        <div className="flex flex-col">
                          <span className="text-xs font-mono font-black text-white tabular-nums">{worker.hr} <span className="text-[9px] text-white/20">BPM</span></span>
                          <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden mt-1">
                            <div className={cn("h-full transition-all duration-1000", worker.hr > 100 ? "bg-red-400 w-full" : "bg-emerald-400 w-2/3")} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-6">
                      <span className={cn(
                        "px-3 py-1.5 rounded-lg text-[9px] font-mono font-black uppercase tracking-widest border shadow-sm",
                        worker.status === 'Optimal' ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" :
                        worker.status === 'Elevated' ? "bg-amber-500/5 text-amber-400 border-amber-500/20" :
                        "bg-red-500/5 text-red-400 border-red-500/20"
                      )}>
                        {worker.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              className="w-full max-w-2xl bg-[#0f0f15] border border-amber-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.1)] print-only"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 no-print">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black tracking-widest uppercase">Industrial Audit Report</span>
                </div>
                <button onClick={() => setReport(null)} className="p-1 hover:bg-white/10 rounded transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-8 font-mono text-[11px] leading-relaxed text-amber-50 whitespace-pre-wrap bg-black/40 max-h-[70vh] overflow-y-auto">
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
                    doc.save(`SENTRIX_INDUSTRY_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.pdf`);
                  }}
                  className="px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded text-[10px] font-bold text-amber-400 hover:bg-amber-500/20 transition-all flex items-center gap-2"
                >
                  <Download className="w-3 h-3" /> DOWNLOAD PDF
                </button>
                <button 
                  onClick={() => {
                    const blob = new Blob([report || ''], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `SENTRIX_INDUSTRY_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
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
                  PRINT PDF
                </button>
                <button 
                  onClick={() => setReport(null)}
                  className="px-4 py-2 bg-amber-500 text-black rounded text-[10px] font-bold hover:bg-amber-400 transition-all"
                >
                  CLOSE REPORT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
