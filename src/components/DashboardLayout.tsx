import React, { useState } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Factory, GraduationCap, Menu, X, LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/store/useStore';
import { cn } from '@/utils/cn';

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const logout = useAuthStore(state => state.logout);

  const sectors = [
    { name: 'Defence', path: '/defence', icon: Shield, color: 'text-cyan-400' },
    { name: 'Industry', path: '/industry', icon: Factory, color: 'text-amber-400' },
    { name: 'Campus', path: '/campus', icon: GraduationCap, color: 'text-emerald-400' },
  ];

  return (
    <div className="flex min-h-screen bg-black text-white selection:bg-cyan-500 selection:text-black">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-b border-white/10 z-[60] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-cyan-400" />
          <span className="text-xl font-black tracking-tighter">SENTRIX</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed inset-0 z-[70] bg-black p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-cyan-400" />
                <span className="text-2xl font-black tracking-tighter">SENTRIX</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2">
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="flex-1 space-y-4">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Operational Sectors</div>
              {sectors.map((sector) => (
                <NavLink
                  key={sector.name}
                  to={sector.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-4 px-6 py-5 rounded-2xl transition-all",
                    isActive 
                      ? "bg-white/10 text-white border border-white/10" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <sector.icon className={cn("w-6 h-6", sector.color)} />
                  <span className="text-lg font-bold">{sector.name}</span>
                </NavLink>
              ))}
            </div>

            <button 
              onClick={() => {
                logout();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-4 px-6 py-5 w-full text-red-400 hover:bg-red-500/5 rounded-2xl transition-all mt-auto"
            >
              <LogOut className="w-6 h-6" />
              <span className="text-lg font-bold">Sign Out</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-16 lg:pt-0">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-t border-white/10 z-50 flex items-center justify-around px-2">
        {sectors.map((sector) => (
          <NavLink
            key={sector.name}
            to={sector.path}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all",
              isActive ? "text-white" : "text-gray-500"
            )}
          >
            {({ isActive }) => (
              <>
                <sector.icon className={cn("w-5 h-5", isActive ? sector.color : "text-gray-500")} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">{sector.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};
