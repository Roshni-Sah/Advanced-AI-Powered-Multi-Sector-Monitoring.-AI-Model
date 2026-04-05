import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { Shield, Factory, GraduationCap, LayoutDashboard, LogOut, Activity } from 'lucide-react';
import { useAuthStore } from '@/store/useStore';
import { cn } from '@/utils/cn';

export const DashboardSidebar = () => {
  const logout = useAuthStore(state => state.logout);

  const sectors = [
    { name: 'Defence', path: '/defence', icon: Shield, color: 'text-cyan-400' },
    { name: 'Industry', path: '/industry', icon: Factory, color: 'text-amber-400' },
    { name: 'Campus', path: '/campus', icon: GraduationCap, color: 'text-emerald-400' },
    { name: 'Live Stream', path: '/live', icon: Activity, color: 'text-cyan-400' },
  ];

  return (
    <div className="w-72 bg-[#050505] border-r border-white/5 flex flex-col h-screen sticky top-0">
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-white uppercase italic">SENTRIX</span>
        </div>
      </div>

      <div className="flex-1 px-4 space-y-1">
        <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-6 px-4">Operational Sectors</div>
        {sectors.map((sector) => (
          <NavLink
            key={sector.name}
            to={sector.path}
            className={({ isActive }) => cn(
              "flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden",
              isActive 
                ? "bg-white/5 text-white shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]" 
                : "text-white/40 hover:text-white hover:bg-white/[0.02]"
            )}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 bg-cyan-500 rounded-r-full"
                  />
                )}
                <sector.icon className={cn(
                  "w-5 h-5 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3",
                  isActive ? sector.color : "text-white/20 group-hover:text-white/60"
                )} />
                <span className="text-sm font-black uppercase tracking-widest">{sector.name}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>

      <div className="p-6 mt-auto">
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl mb-6">
          <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-2">System Status</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-500 uppercase">All Cores Active</span>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-4 px-4 py-4 w-full text-white/40 hover:text-red-400 hover:bg-red-500/5 rounded-2xl transition-all duration-300 group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-black uppercase tracking-widest">Sign Out</span>
        </button>
      </div>
    </div>
  );
};
