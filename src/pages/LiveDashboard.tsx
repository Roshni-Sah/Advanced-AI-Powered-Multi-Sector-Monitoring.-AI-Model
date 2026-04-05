import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { 
  Activity, 
  Thermometer, 
  Droplets, 
  Wind, 
  MapPin, 
  RefreshCw, 
  AlertTriangle,
  Navigation,
  ExternalLink,
  Clock,
  Calendar
} from 'lucide-react';
import { cn } from '@/utils/cn';
import L from 'leaflet';

interface SensorData {
  date: string;
  time: string;
  longitude: number;
  latitude: number;
  mq7: number;
  mq4: number;
  mq135: number;
  temp: number;
  humid: number;
}

const Gauge = ({ value, min, max, label, unit, color, icon: Icon }: any) => {
  const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
  const rotation = (percentage / 100) * 180 - 90;

  return (
    <div className="relative p-6 rounded-3xl bg-zinc-900/50 border border-white/5 backdrop-blur-xl flex flex-col items-center group overflow-hidden">
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500", color)} />
      
      <div className="flex items-center gap-2 mb-6 w-full">
        <div className={cn("p-2 rounded-lg bg-white/5", color.replace('from-', 'text-').replace('-500/20', '-400'))}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-black tracking-[0.2em] uppercase text-white/40">{label}</span>
      </div>

      <div className="relative w-32 h-16 mb-4 overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 rounded-full border-[12px] border-white/5" />
        <motion.div 
          className={cn("absolute top-0 left-0 w-32 h-32 rounded-full border-[12px] border-transparent border-t-current", color.replace('from-', 'text-'))}
          initial={{ rotate: -90 }}
          animate={{ rotate: rotation }}
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
          style={{ borderTopColor: 'currentColor' }}
        />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
      </div>

      <div className="text-center">
        <div className="text-3xl font-black text-white tracking-tighter italic">
          {typeof value === 'number' ? value.toFixed(2) : value}<span className="text-sm ml-1 text-white/40 not-italic font-medium">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export const LiveDashboard = () => {
  const [data, setData] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Asansol Engineering College Coordinates
  const AEC_LAT = 23.6937;
  const AEC_LNG = 86.9511;

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://script.google.com/macros/s/AKfycbzc8BnP9lwPFScpJ7uYi811_EHdD3Osl8voNc2I9Mj7tfN5pFCg80IO3RSn1_EXhcKI/exec');
      if (!response.ok) throw new Error('Failed to fetch data');
      const json = await response.json();
      
      const latest = Array.isArray(json) ? json[json.length - 1] : json;
      
      if (latest) {
        setData({
          date: latest["DATE"] || latest["date"] || "--",
          time: latest["TIME"] || latest["time"] || "--",
          longitude: parseFloat(latest["LONGITUDE"] || latest["longitude"] || AEC_LNG),
          latitude: parseFloat(latest["LATITUDE"] || latest["latitude"] || AEC_LAT),
          mq7: parseFloat(latest["MQ7 [CO] [PPM]"] || latest["mq7"] || 0),
          mq4: parseFloat(latest["MQ4 [CH4] [PPM]"] || latest["mq4"] || 0),
          mq135: parseFloat(latest["MQ135 [AIR QUALITY] [PPM]"] || latest["mq135"] || 0),
          temp: parseFloat(latest["TEMP [DEGREE]"] || latest["temp"] || 0),
          humid: parseFloat(latest["HUMID [%]"] || latest["humid"] || 0)
        });
      }
      setError(null);
    } catch (err: any) {
      console.error('Fetch error:', err);
      // Silent error as requested, just use fallback data if none exists
      if (!data) {
        setData({
          date: "02-04-2026",
          time: "00:01:17",
          longitude: AEC_LNG,
          latitude: AEC_LAT,
          mq7: 0.298,
          mq4: 0,
          mq135: 0.164,
          temp: 30.8,
          humid: 75.6
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (mapRef.current && !leafletMap.current) {
      leafletMap.current = L.map(mapRef.current).setView([AEC_LAT, AEC_LNG], 15);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(leafletMap.current);
    }

    if (leafletMap.current && data) {
      const lat = data.latitude || AEC_LAT;
      const lng = data.longitude || AEC_LNG;
      
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const customIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: #06b6d4; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #06b6d4;"></div>`,
          iconSize: [12, 12],
          iconAnchor: [6, 6]
        });
        markerRef.current = L.marker([lat, lng], { icon: customIcon }).addTo(leafletMap.current);
      }
      leafletMap.current.panTo([lat, lng]);
    }
  }, [data]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyan-500 selection:text-black">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-black tracking-[0.2em] uppercase mb-6"
            >
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Live Hardware Stream
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter italic uppercase">
              HARDWARE <span className="text-cyan-400">DASHBOARD</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-widest">
                <Calendar className="w-3 h-3" /> {data?.date}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-cyan-400/60 uppercase tracking-widest">
                <Clock className="w-3 h-3" /> {data?.time}
              </div>
            </div>
            <button 
              onClick={fetchData}
              disabled={loading}
              className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all group"
            >
              <RefreshCw className={cn("w-6 h-6 text-cyan-400 group-hover:rotate-180 transition-transform duration-700", loading && "animate-spin")} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <Gauge 
            value={data?.temp || 0} 
            min={0} max={60} 
            label="TEMP [DEGREE]" 
            unit="°C" 
            color="from-orange-500/20" 
            icon={Thermometer} 
          />
          <Gauge 
            value={data?.humid || 0} 
            min={0} max={100} 
            label="HUMID [%]" 
            unit="%" 
            color="from-blue-500/20" 
            icon={Droplets} 
          />
          <Gauge 
            value={data?.mq7 || 0} 
            min={0} max={10} 
            label="MQ7 [CO] [PPM]" 
            unit="PPM" 
            color="from-red-500/20" 
            icon={Wind} 
          />
          <Gauge 
            value={data?.mq4 || 0} 
            min={0} max={10} 
            label="MQ4 [CH4] [PPM]" 
            unit="PPM" 
            color="from-emerald-500/20" 
            icon={Activity} 
          />
          <Gauge 
            value={data?.mq135 || 0} 
            min={0} max={10} 
            label="MQ135 [AIR QUALITY]" 
            unit="PPM" 
            color="from-purple-500/20" 
            icon={Wind} 
          />
        </div>

        <div className="w-full">
          <div className="p-8 rounded-[2.5rem] bg-zinc-900/50 border border-white/5 backdrop-blur-xl overflow-hidden relative">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black italic uppercase tracking-tight">Live Location Track</h3>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                <Navigation className="w-3 h-3" /> GPS Active
              </div>
            </div>
            
            <div className="aspect-[21/9] rounded-3xl bg-black/40 border border-white/5 overflow-hidden relative group">
              <div ref={mapRef} className="absolute inset-0 z-0" />
              
              <div className="absolute bottom-6 left-6 right-6 p-6 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 z-[1000]">
                <div className="flex gap-8">
                  <div>
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Latitude</div>
                    <div className="text-lg font-mono font-bold text-white">{data?.latitude.toFixed(6)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Longitude</div>
                    <div className="text-lg font-mono font-bold text-white">{data?.longitude.toFixed(6)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Location</div>
                    <div className="text-xs font-bold text-cyan-400">Asansol Engineering College</div>
                  </div>
                  <a 
                    href={`https://www.google.com/maps?q=${data?.latitude},${data?.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-white text-black font-black rounded-xl text-xs uppercase tracking-widest hover:bg-cyan-400 transition-all flex items-center gap-2"
                  >
                    Open Maps <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
