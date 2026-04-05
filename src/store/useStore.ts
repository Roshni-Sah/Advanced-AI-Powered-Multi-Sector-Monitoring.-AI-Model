import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  user: { name: string; role: string } | null;
  login: (email: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  login: (email) => set({ 
    isAuthenticated: true, 
    user: { name: email.split('@')[0], role: 'Admin' } 
  }),
  logout: () => set({ isAuthenticated: false, user: null }),
}));

interface SystemState {
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  isLockdown: boolean;
  alerts: Array<{ 
    id: string; 
    message: string; 
    type: 'info' | 'warning' | 'critical'; 
    time: string;
    source: string;
    severity: number; // 1-10
  }>;
  // Industry Metrics
  industryMetrics: {
    temp: number;
    gas: number;
    pressure: number;
    personnel: number;
    status: string;
    workers: Array<{
      id: string;
      zone: string;
      hr: number;
      status: 'Optimal' | 'Elevated' | 'Warning';
    }>;
    dataLink: {
      status: 'CONNECTED' | 'DISCONNECTED' | 'SYNCING';
      storedData: Array<{ id: string; timestamp: string; value: string }>;
    };
  };
  // Campus Metrics
  campusMetrics: {
    population: number;
    zones: Array<{ name: string; occupancy: number; status: string }>;
    securityCoverage: number;
  };
  setThreatLevel: (level: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  toggleLockdown: () => void;
  addAlert: (message: string, type: 'info' | 'warning' | 'critical', source?: string, severity?: number) => void;
  clearAlerts: () => void;
  updateIndustryMetrics: (metrics: Partial<SystemState['industryMetrics']>) => void;
  updateCampusMetrics: (metrics: Partial<SystemState['campusMetrics']>) => void;
  setGasLevel: (level: number) => void;
  updateWorkers: (workers: SystemState['industryMetrics']['workers']) => void;
  setDataLinkStatus: (status: SystemState['industryMetrics']['dataLink']['status']) => void;
  addStoredData: (value: string) => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  threatLevel: 'LOW',
  isLockdown: false,
  alerts: [
    { 
      id: '1', 
      message: 'System Initialized', 
      type: 'info', 
      time: new Date().toLocaleTimeString(),
      source: 'CORE_KERNEL',
      severity: 1
    },
    { 
      id: '2', 
      message: 'Perimeter Scan Complete', 
      type: 'info', 
      time: new Date(Date.now() - 5000).toLocaleTimeString(),
      source: 'RADAR_ARRAY',
      severity: 2
    },
    { 
      id: '3', 
      message: 'Unidentified Signal Detected', 
      type: 'warning', 
      time: new Date(Date.now() - 15000).toLocaleTimeString(),
      source: 'SIGINT_ALPHA',
      severity: 5
    },
  ],
  industryMetrics: {
    temp: 74.2,
    gas: 0.04,
    pressure: 104.2,
    personnel: 128,
    status: 'NOMINAL_OPERATION',
    workers: [
      { id: 'W-901', zone: 'A-1', hr: 72, status: 'Optimal' },
      { id: 'W-902', zone: 'B-4', hr: 88, status: 'Elevated' },
      { id: 'W-903', zone: 'A-2', hr: 68, status: 'Optimal' },
      { id: 'W-904', zone: 'C-1', hr: 94, status: 'Warning' },
    ],
    dataLink: {
      status: 'CONNECTED',
      storedData: []
    }
  },
  campusMetrics: {
    population: 12482,
    zones: [
      { name: 'Main Library', occupancy: 412, status: 'SECURE' },
      { name: 'Science Wing', occupancy: 285, status: 'SECURE' },
      { name: 'Student Union', occupancy: 498, status: 'SECURE' },
      { name: 'North Dorms', occupancy: 156, status: 'SECURE' },
    ],
    securityCoverage: 100
  },
  setThreatLevel: (level) => set({ threatLevel: level }),
  toggleLockdown: () => set((state) => ({ isLockdown: !state.isLockdown })),
  addAlert: (message, type, source = 'SYSTEM', severity = 1) => set((state) => ({
    alerts: [{ 
      id: Math.random().toString(), 
      message, 
      type, 
      time: new Date().toLocaleTimeString(),
      source,
      severity
    }, ...state.alerts].slice(0, 50)
  })),
  clearAlerts: () => set({ alerts: [] }),
  updateIndustryMetrics: (metrics) => set((state) => ({
    industryMetrics: { ...state.industryMetrics, ...metrics }
  })),
  updateCampusMetrics: (metrics) => set((state) => ({
    campusMetrics: { ...state.campusMetrics, ...metrics }
  })),
  setGasLevel: (level) => set((state) => ({
    industryMetrics: { ...state.industryMetrics, gas: level }
  })),
  updateWorkers: (workers) => set((state) => ({
    industryMetrics: { ...state.industryMetrics, workers }
  })),
  setDataLinkStatus: (status) => set((state) => ({
    industryMetrics: { ...state.industryMetrics, dataLink: { ...state.industryMetrics.dataLink, status } }
  })),
  addStoredData: (value) => set((state) => ({
    industryMetrics: { 
      ...state.industryMetrics, 
      dataLink: { 
        ...state.industryMetrics.dataLink, 
        storedData: [
          { id: Math.random().toString(), timestamp: new Date().toLocaleTimeString(), value },
          ...state.industryMetrics.dataLink.storedData
        ].slice(0, 10)
      } 
    }
  })),
}));
