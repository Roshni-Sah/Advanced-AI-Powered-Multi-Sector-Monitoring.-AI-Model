import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  GraduationCap, 
  Users, 
  MapPin, 
  ShieldAlert,
  Search,
  BookOpen,
  Wifi,
  FileText,
  X,
  Loader2,
  Download,
  Upload
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { generateSystemReport } from '@/services/aiService';
import { useSystemStore } from '@/store/useStore';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapsIntelligence } from '@/components/MapsIntelligence';

const ZoneCard = ({ name, occupancy, status, color }: any) => {
  const colorClasses: Record<string, string> = {
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
  };

  const capacity = 500;
  const percentage = (occupancy / capacity) * 100;

  return (
    <div className="p-6 bg-[#0a0a0a] border border-white/5 rounded-2xl group hover:border-emerald-500/30 transition-all duration-500 relative overflow-hidden">
      {/* Hardware Accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-emerald-500/30 group-hover:border-emerald-500 transition-colors" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-emerald-500/30 group-hover:border-emerald-500 transition-colors" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-emerald-500/30 group-hover:border-emerald-500 transition-colors" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-emerald-500/30 group-hover:border-emerald-500 transition-colors" />
      
      {/* Background Glow */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full group-hover:bg-emerald-500/10 transition-all" />

      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <div className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[0.3em] mb-1">{name}</div>
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-1.5 h-1.5 rounded-full animate-pulse", 
              status === 'SECURE' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
            )} />
            <span className={cn("text-[9px] font-mono font-black uppercase tracking-widest", status === 'SECURE' ? "text-emerald-400" : "text-red-400")}>{status}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest mb-1">LOAD</div>
          <div className="text-xs font-mono font-black text-white/60">{Math.round(percentage)}%</div>
        </div>
      </div>
      
      <div className="flex items-baseline gap-2 mb-4 relative z-10">
        <div className="text-4xl font-mono font-black text-white italic tracking-tighter tabular-nums group-hover:text-emerald-400 transition-colors">{occupancy}</div>
        <div className="text-[9px] text-white/20 font-mono font-black uppercase tracking-widest">Active_Units</div>
      </div>

      <div className="relative h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "circOut" }}
          className={cn("absolute h-full rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]", colorClasses[color] || "bg-gray-500")} 
        />
        {/* Scanning line effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-20 animate-scan pointer-events-none" />
      </div>
    </div>
  );
};

const MAPS_API_KEY =
  process.env.VITE_GOOGLE_MAPS_API_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
  (globalThis as any).VITE_GOOGLE_MAPS_API_KEY ||
  '';
const hasValidKey = Boolean(MAPS_API_KEY) && MAPS_API_KEY !== 'YOUR_API_KEY' && MAPS_API_KEY !== 'MY_MAPS_KEY';

interface CampusLocation {
  lat: number;
  lng: number;
  name: string;
  density: 'HIGH_DENSITY' | 'MEDIUM_DENSITY' | 'LOW_DENSITY';
  activeUsers: number;
}

const CAMPUS_LOCATIONS: CampusLocation[] = [
  { lat: 28.5921, lng: 77.2141, name: 'Main Campus', density: 'HIGH_DENSITY', activeUsers: 456 },
  { lat: 28.5935, lng: 77.2165, name: 'Engineering Block', density: 'MEDIUM_DENSITY', activeUsers: 234 },
  { lat: 28.5905, lng: 77.2125, name: 'Library Zone', density: 'LOW_DENSITY', activeUsers: 89 },
  { lat: 28.5940, lng: 77.2180, name: 'Student Center', density: 'HIGH_DENSITY', activeUsers: 312 },
];

const getDensityColor = (density: string) => {
  switch (density) {
    case 'HIGH_DENSITY':
      return '#ef4444'; // red
    case 'MEDIUM_DENSITY':
      return '#f59e0b'; // amber
    case 'LOW_DENSITY':
      return '#10b981'; // emerald
    default:
      return '#6b7280';
  }
};

const CampusMap = () => {
  const [selectedLocation, setSelectedLocation] = React.useState<CampusLocation | null>(null);

  if (!hasValidKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-black/40 rounded-2xl border border-white/5">
        <div className="max-w-md">
          <h2 className="text-xl font-black text-white mb-4">Google Maps API Key Required</h2>
          <p className="text-gray-400 text-xs mb-6">Tactical surveillance requires a valid Google Maps Platform API key.</p>
          <div className="text-left space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
            <p className="text-[10px] text-gray-500 font-bold uppercase">Setup Instructions:</p>
            <ol className="text-[10px] text-gray-300 space-y-2 list-decimal ml-4">
              <li>Get an API key: <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener" className="text-emerald-400 underline">Google Cloud Console</a></li>
              <li>Open <strong>Settings</strong> (⚙️ gear icon, top-right)</li>
              <li>Select <strong>Secrets</strong></li>
              <li>Add <code>VITE_GOOGLE_MAPS_API_KEY</code> with your key</li>
            </ol>
          </div>
          <p className="mt-6 text-[9px] text-gray-500 italic">The system will re-initialize automatically once the key is detected.</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={MAPS_API_KEY} version="weekly">
      <Map
        defaultCenter={{ lat: 28.592, lng: 77.215 }}
        defaultZoom={15}
        mapId="DEMO_MAP_ID"
        style={{ width: '100%', height: '100%' }}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      >
        {CAMPUS_LOCATIONS.map((location) => (
          <AdvancedMarker
            key={location.name}
            position={{ lat: location.lat, lng: location.lng }}
            onClick={() => setSelectedLocation(location)}
            title={location.name}
          >
            <div
              className="w-6 h-6 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-125 transition-transform"
              style={{ backgroundColor: getDensityColor(location.density) }}
            />
          </AdvancedMarker>
        ))}
      </Map>

      {/* Location Details Overlay */}
      {selectedLocation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="absolute bottom-6 left-6 p-4 bg-black/80 border border-white/20 rounded-xl backdrop-blur-md max-w-xs"
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-sm font-black text-white">{selectedLocation.name}</h3>
              <p className="text-[10px] text-white/60 mt-1">{selectedLocation.density.replace(/_/g, ' ')}</p>
            </div>
            <button
              onClick={() => setSelectedLocation(null)}
              className="text-white/40 hover:text-white/80 transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-white/60">Active Users</span>
              <span className="font-black text-white">{selectedLocation.activeUsers}</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-white/60">Coordinates</span>
              <span className="font-mono text-white/80">{selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}</span>
            </div>
          </div>
        </motion.div>
      )}
    </APIProvider>
  );
};

export const CampusDashboard = () => {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [report, setReport] = React.useState<string | null>(null);
  const { campusMetrics, alerts } = useSystemStore();

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const recentAlerts = alerts.filter(a => a.source.includes('CAMPUS') || a.source === 'CORE_KERNEL').slice(0, 5);
      
      const context = `
        FACILITY: CENTRAL_UNIVERSITY_CORE
        POPULATION: ${campusMetrics.population}
        ZONES: ${campusMetrics.zones.map(z => `${z.name} (${z.occupancy})`).join(', ')}
        SECURITY_COVERAGE: ${campusMetrics.securityCoverage}%
        ACTIVE_ALERTS: ${recentAlerts.length}
        RECENT_ALERTS: ${recentAlerts.map(a => `[${a.time}] ${a.message}`).join('; ')}
        SYSTEM_TIME: ${new Date().toISOString()}
      `;
      
      const aiReport = await generateSystemReport('CAMPUS', context);
      
      if (aiReport) {
        setReport(aiReport);
      } else {
        const fallbackContent = `
SENTRIX CAMPUS SECURITY AUDIT (FALLBACK)
========================================
TIMESTAMP: ${new Date().toLocaleString()}
FACILITY: CENTRAL_UNIVERSITY_CORE
STATUS: SECURE_OPERATIONAL

POPULATION METRICS:
- Total Campus Population: ${campusMetrics.population}
${campusMetrics.zones.map(z => `- ${z.name}: ${z.occupancy} (${Math.round((z.occupancy / 500) * 100)}% CAPACITY)`).join('\n')}

SECURITY LOGS:
- Perimeter Gates: LOCKED
- Surveillance Coverage: ${campusMetrics.securityCoverage}%
- Active Alerts: ${recentAlerts.length}
- Last Patrol: 12m ago

RECENT ALERTS:
${recentAlerts.length > 0 ? recentAlerts.map(a => `- [${a.time}] ${a.message}`).join('\n') : '- No critical alerts detected.'}

INCIDENT SUMMARY:
Minor unauthorized access attempt at Lab 402 resolved by automated lockdown. Crowd density at Student Union is approaching threshold; monitoring for potential congestion.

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
    <div className="min-h-screen bg-[#050505] text-white p-4 lg:p-8 selection:bg-emerald-500 selection:text-black pb-20 lg:pb-0 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10 relative">
          <div className="absolute -left-8 top-0 w-1 h-20 bg-emerald-500/20" />
          <div className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)] relative z-10 overflow-hidden group">
                  <GraduationCap className="w-10 h-10 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="absolute -inset-2 bg-emerald-500/5 blur-xl rounded-full animate-pulse" />
              </div>
              <div className="h-16 w-px bg-white/10" />
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[8px] font-mono font-black text-emerald-400 tracking-[0.2em]">CORE_SYSTEM_v4.2</span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[8px] font-mono font-black text-emerald-400/60 uppercase tracking-widest">System_Online</span>
                  </div>
                </div>
                <h1 className="text-6xl font-mono font-black tracking-tighter italic uppercase leading-none text-white">SMART CAMPUS</h1>
                <p className="text-white/20 text-[10px] font-mono font-black uppercase tracking-[0.5em] mt-3 flex items-center gap-2">
                  <span className="w-8 h-px bg-white/10" />
                  Central University Security Hub
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <div className="text-right hidden sm:block">
              <div className="text-[9px] text-white/20 font-mono font-black uppercase tracking-[0.3em] mb-1">LIVE_POPULATION</div>
              <div className="text-4xl font-mono font-black text-emerald-400 italic tracking-tighter tabular-nums drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                {campusMetrics.population.toLocaleString()}
              </div>
            </div>
            <div className="hidden sm:block h-16 w-px bg-white/10" />
            <div className="flex gap-4">
              <button 
                onClick={generateReport}
                disabled={isGenerating}
                className="px-10 py-5 bg-emerald-500 text-black font-mono font-black uppercase tracking-[0.3em] text-[11px] rounded-2xl hover:bg-emerald-400 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-4 shadow-[0_15px_40px_rgba(16,185,129,0.25)] relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <div className="relative z-10 flex items-center gap-3">
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                  {isGenerating ? "PROCESSING..." : "GENERATE AUDIT"}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Zone Overview */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {campusMetrics.zones.map(zone => (
                <ZoneCard key={zone.name} name={zone.name} occupancy={zone.occupancy} status={zone.status} color="emerald" />
              ))}
            </div>

            <div className="p-8 bg-white/[0.02] border border-white/5 rounded-[2.5rem]">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-emerald-400" /> Real-time Movement Map
                </h3>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">High Density</span>
                  </div>
                </div>
              </div>
              <div className="aspect-video bg-black/40 rounded-3xl border border-white/5 relative overflow-hidden">
                <CampusMap />
              </div>
            </div>
          </div>

          {/* Right: Alerts & Activity */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-8 bg-[#080808] border border-white/5 rounded-[2.5rem] h-[600px] flex flex-col relative overflow-hidden group">
              {/* Hardware Accents */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[80px] group-hover:bg-emerald-500/10 transition-all" />
              <div className="absolute top-8 right-8 w-4 h-4 border-t-2 border-r-2 border-emerald-500/20" />
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
                      <ShieldAlert className="w-4 h-4 text-red-400" /> Security Feed
                    </h3>
                    <p className="text-[8px] font-mono text-white/10 uppercase tracking-widest">Active_Surveillance_Stream</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/5 rounded-lg border border-red-500/20">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                    <span className="text-[9px] font-mono font-black text-red-400 uppercase tracking-widest">Live</span>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                  {alerts.filter(a => a.source === 'CAMPUS' || a.source === 'AI_DETECTOR').slice(0, 10).map((alert, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={alert.id} 
                      className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl group/alert hover:bg-white/[0.05] hover:border-white/20 transition-all duration-300 relative overflow-hidden"
                    >
                      <div className={cn(
                        "absolute left-0 top-0 bottom-0 w-1 shadow-[0_0_10px_rgba(239,68,68,0.3)]",
                        alert.type === 'critical' ? "bg-red-500" : "bg-amber-500"
                      )} />
                      <div className="flex justify-between items-start mb-3">
                        <span className={cn(
                          "text-[8px] font-mono font-black px-2 py-0.5 rounded uppercase tracking-widest border",
                          alert.type === 'critical' ? "text-red-400 bg-red-400/10 border-red-500/20" : "text-amber-400 bg-amber-400/10 border-amber-500/20"
                        )}>
                          {alert.type}
                        </span>
                        <span className="text-[10px] text-white/20 font-mono font-bold">{alert.time}</span>
                      </div>
                      <div className="text-[11px] font-mono font-black text-white uppercase tracking-widest leading-relaxed group-hover/alert:text-emerald-400 transition-colors">{alert.message}</div>
                      <div className="flex items-center gap-2 mt-4">
                        <div className="w-6 h-px bg-white/10" />
                        <div className="text-[8px] text-white/20 font-mono font-black uppercase tracking-widest">LOG_ID: {alert.id.slice(0, 8)}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-8 pt-8 border-t border-white/5 bg-gradient-to-t from-black/20 to-transparent p-4 rounded-b-3xl">
                  <h4 className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                    Tactical Override Controls
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <button className="group relative p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[9px] font-mono font-black uppercase tracking-widest text-red-400 hover:bg-red-500 hover:text-black transition-all overflow-hidden">
                      <div className="relative z-10 flex items-center justify-center gap-2">
                        <ShieldAlert className="w-3 h-3" /> LOCK GATES
                      </div>
                    </button>
                    <button className="group relative p-4 bg-white/5 border border-white/10 rounded-2xl text-[9px] font-mono font-black uppercase tracking-widest text-white/40 hover:bg-white/10 hover:text-white transition-all overflow-hidden">
                      <div className="relative z-10 flex items-center justify-center gap-2">
                        <Wifi className="w-3 h-3" /> PA SYSTEM
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-[400px] rounded-[2.5rem] overflow-hidden border border-white/5 relative group">
              <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10" />
              <MapsIntelligence sector="CAMPUS" className="h-full" />
              <div className="absolute bottom-4 left-4 z-20">
                <div className="px-3 py-1.5 bg-black/80 backdrop-blur-md border border-white/10 rounded-lg flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[8px] font-mono font-black text-white/60 uppercase tracking-widest">Satellite_Link_Active</span>
                </div>
              </div>
            </div>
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
              className="w-full max-w-2xl bg-[#050a05] border border-emerald-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.1)] print-only"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 no-print">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black tracking-widest uppercase">Campus Security Report</span>
                </div>
                <button onClick={() => setReport(null)} className="p-1 hover:bg-white/10 rounded transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-8 font-mono text-[11px] leading-relaxed text-emerald-50 whitespace-pre-wrap bg-black/40 max-h-[70vh] overflow-y-auto">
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
                    doc.save(`SENTRIX_CAMPUS_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.pdf`);
                  }}
                  className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded text-[10px] font-bold text-emerald-400 hover:bg-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <Download className="w-3 h-3" /> DOWNLOAD PDF
                </button>
                <button 
                  onClick={() => {
                    const blob = new Blob([report || ''], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `SENTRIX_CAMPUS_REPORT_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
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
                  className="px-4 py-2 bg-emerald-500 text-black rounded text-[10px] font-bold hover:bg-emerald-400 transition-all"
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
