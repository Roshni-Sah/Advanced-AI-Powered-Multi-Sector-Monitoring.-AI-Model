import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { DefenceDashboard } from './pages/DefenceDashboard';
import { IndustryDashboard } from './pages/IndustryDashboard';
import { CampusDashboard } from './pages/CampusDashboard';
import { LiveDashboard } from './pages/LiveDashboard';
import { LoginPage } from './pages/LoginPage';
import { useAuthStore } from './store/useStore';
import { DashboardLayout } from './components/DashboardLayout';
import socket from './utils/socket';
import { useSystemStore } from './store/useStore';

const SocketHandler = () => {
  const { addAlert, setThreatLevel, setGasLevel } = useSystemStore();

  useEffect(() => {
    socket.on('defence_alert', (alert) => {
      addAlert(
        alert.message, 
        alert.severity === 'HIGH' ? 'critical' : alert.severity === 'MEDIUM' ? 'warning' : 'info',
        'AI_DETECTOR',
        alert.severity === 'HIGH' ? 9 : alert.severity === 'MEDIUM' ? 6 : 3
      );
      if (alert.severity === 'HIGH') setThreatLevel('HIGH');
    });

    socket.on('gas_update', (data) => {
      setGasLevel(parseFloat(data.level));
    });

    return () => {
      socket.off('defence_alert');
      socket.off('gas_update');
    };
  }, [addAlert, setThreatLevel, setGasLevel]);

  return null;
};

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
          <div className="text-center">
            <h1 className="text-4xl font-black text-white mb-4">SYSTEM ERROR</h1>
            <p className="text-gray-400 mb-8">A critical error has occurred. Please refresh the system.</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-cyan-500 text-black font-bold rounded-full"
            >
              REBOOT SYSTEM
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  return isAuthenticated ? <DashboardLayout>{children}</DashboardLayout> : <Navigate to="/login" />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <SocketHandler />
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/defence" 
            element={
              <ProtectedRoute>
                <DefenceDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/industry" 
            element={
              <ProtectedRoute>
                <IndustryDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/campus" 
            element={
              <ProtectedRoute>
                <CampusDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/live" 
            element={
              <ProtectedRoute>
                <LiveDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
