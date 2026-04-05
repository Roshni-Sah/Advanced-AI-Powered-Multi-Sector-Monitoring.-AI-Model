import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Search, Loader2, ExternalLink, Info, AlertTriangle } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { getMapsInfo } from '@/services/aiService';
import { cn } from '@/utils/cn';

interface MapsIntelligenceProps {
  sector: 'DEFENCE' | 'INDUSTRY' | 'CAMPUS';
  className?: string;
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export const MapsIntelligence: React.FC<MapsIntelligenceProps> = ({ sector, className }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string; chunks: any[] } | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | undefined>();
  const [selectedMarker, setSelectedMarker] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 20.5937, lng: 78.9629 }); // Default to India

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setLocation(loc);
          setMapCenter({ lat: loc.latitude, lng: loc.longitude });
        },
        (error) => {
          console.warn("Geolocation failed:", error);
        }
      );
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() && !result) {
      const defaultQueries = {
        DEFENCE: "Nearby hospitals and emergency services for tactical support",
        INDUSTRY: "Nearby industrial suppliers and hazardous waste facilities",
        CAMPUS: "Nearby student housing and public transportation hubs"
      };
      const initialQuery = defaultQueries[sector];
      setLoading(true);
      const data = await getMapsInfo(initialQuery, location);
      setResult(data);
      setLoading(false);
      return;
    }

    if (!query.trim()) return;

    setLoading(true);
    const data = await getMapsInfo(query, location);
    setResult(data);
    setLoading(false);
  };

  // Initial load
  useEffect(() => {
    handleSearch();
  }, [sector]);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className={cn("p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col h-full items-center justify-center", className)}>
        <AlertTriangle className="w-8 h-8 text-amber-500 mb-3" />
        <p className="text-xs text-white/60 text-center">Google Maps API key is not configured</p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <div className={cn("p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col h-full", className)}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/20 flex items-center gap-3">
            <MapPin className="w-4 h-4 text-cyan-400" /> Maps Intelligence
          </h3>
          <div className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-widest">
            <div className={cn("w-2 h-2 rounded-full animate-pulse", location ? "bg-green-500" : "bg-amber-500")} />
            {location ? "GPS Active" : "GPS Offline"}
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Query local infrastructure..."
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 pr-12 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-cyan-400 hover:text-cyan-300 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </button>
        </form>

        <div className="flex-1 flex gap-6 overflow-hidden">
          {/* Map Section */}
          <div className="flex-1 bg-black/40 rounded-xl border border-white/10 overflow-hidden">
            <Map center={mapCenter} zoom={11} mapId="maps-intelligence-map" style={{ width: '100%', height: '100%' }}>
              {location && (
                <AdvancedMarker position={{ lat: location.latitude, lng: location.longitude }} title="Your Location">
                  <div className="w-6 h-6 bg-cyan-400 rounded-full border-2 border-white shadow-lg"></div>
                </AdvancedMarker>
              )}
              {result?.chunks.map((chunk, idx) => {
                const lat = chunk.maps?.latitude;
                const lng = chunk.maps?.longitude;
                if (!lat || !lng) return null;
                return (
                  <AdvancedMarker
                    key={idx}
                    position={{ lat, lng }}
                    onClick={() => setSelectedMarker(chunk)}
                    title={chunk.maps?.title}
                  >
                    <div className="w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-lg cursor-pointer hover:bg-red-600 transition-colors"></div>
                  </AdvancedMarker>
                );
              })}
              {selectedMarker && (
                <InfoWindow
                  position={{ lat: selectedMarker.maps?.latitude, lng: selectedMarker.maps?.longitude }}
                  onCloseClick={() => setSelectedMarker(null)}
                >
                  <div className="p-2 bg-black rounded text-white text-xs max-w-xs">
                    <p className="font-bold mb-1">{selectedMarker.maps?.title}</p>
                    <a
                      href={selectedMarker.maps?.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 text-[10px] flex items-center gap-1"
                    >
                      View on Google Maps <ExternalLink className="w-2 h-2" />
                    </a>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </div>

          {/* Results Section */}
          <div className="w-80 overflow-y-auto pr-2 custom-scrollbar space-y-6">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="text-sm text-gray-300 leading-relaxed font-medium whitespace-pre-wrap">
                    {result.text}
                  </div>

                  {result.chunks.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">Verified Locations</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {result.chunks.map((chunk, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSelectedMarker(chunk);
                              if (chunk.maps?.latitude && chunk.maps?.longitude) {
                                setMapCenter({ lat: chunk.maps.latitude, lng: chunk.maps.longitude });
                              }
                            }}
                            className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 hover:border-cyan-500/30 transition-all group text-left"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-colors">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                                {chunk.maps?.title || "View on Maps"}
                              </span>
                            </div>
                            <ExternalLink className="w-3 h-3 text-white/20 group-hover:text-cyan-400 transition-colors" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <Info className="w-8 h-8 text-white/10 mb-4" />
                  <p className="text-xs text-white/20 font-bold uppercase tracking-widest">
                    {loading ? "Analyzing local data..." : "Enter a query to begin analysis"}
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </APIProvider>
  );
};
