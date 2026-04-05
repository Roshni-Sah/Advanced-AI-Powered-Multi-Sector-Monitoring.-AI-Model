import React from 'react';
import { motion } from 'motion/react';
import { HeroVisual } from '@/components/HeroVisual';
import { Navbar } from '@/components/Navbar';
import { LightTrails } from '@/components/LightTrails';
import { AboutSection } from '@/components/AboutSection';
import { 
  Shield, 
  Zap, 
  Eye, 
  Activity, 
  Database, 
  Cloud, 
  ChevronRight,
  Target,
  Factory,
  GraduationCap,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const FeatureCard = ({ icon: Icon, title, description }: any) => (
  <motion.div
    whileHover={{ y: -10, boxShadow: '0 25px 50px rgba(0, 255, 159, 0.15)' }}
    whileTap={{ scale: 0.98 }}
    className="p-8 bg-zinc-900/50 rounded-3xl backdrop-blur-xl group transition-all relative overflow-hidden cursor-pointer"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="w-14 h-14 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
      <Icon className="w-7 h-7 text-cyan-400" />
    </div>
    <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{title}</h3>
    <p className="text-gray-400 leading-relaxed text-sm md:text-base">{description}</p>
  </motion.div>
);

const SectorCard = ({ title, icon: Icon, path, color, description }: any) => (
  <Link to={path} className="block group h-full">
    <motion.div
      whileHover={{ 
        y: -15, 
        scale: 1.02,
        boxShadow: `0 30px 60px -12px rgba(0, 0, 0, 0.5), 0 18px 36px -18px rgba(0, 0, 0, 0.5)`
      }}
      whileTap={{ scale: 0.98 }}
      className="relative p-10 rounded-[2.5rem] bg-zinc-900/80 backdrop-blur-md overflow-hidden h-full flex flex-col justify-between group transition-shadow duration-500"
    >
      <div className={`absolute inset-0 bg-gradient-to-br from-${color}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className={`absolute -top-24 -right-24 w-64 h-64 blur-[100px] opacity-20 bg-${color}-500 group-hover:opacity-40 transition-opacity duration-700`} />
      
      <div>
        <div className={`w-16 h-16 rounded-2xl bg-${color}-500/10 flex items-center justify-center mb-8 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_20px_rgba(0,0,0,0.3)]`}>
          <Icon className={`w-8 h-8 text-${color}-400`} />
        </div>
        <h3 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase italic">{title}</h3>
        <p className="text-gray-400 mb-8 leading-relaxed">{description}</p>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-white font-black text-sm tracking-widest uppercase flex items-center gap-3 group-hover:gap-5 transition-all">
          ACCESS SENTRIX <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
        </span>
        <motion.div 
          whileHover={{ scale: 1.2, rotate: 90 }}
          className={`w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-${color}-500 group-hover:text-black transition-all duration-500`}
        >
          <ChevronRight className="w-6 h-6" />
        </motion.div>
      </div>
    </motion.div>
  </Link>
);

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-cyan-500 selection:text-black font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center px-6 overflow-hidden pt-20">
        {/* Background Animation */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[11px] font-black tracking-[0.25em] uppercase mb-10"
              >
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                NEXT-GEN MONITORING
              </motion.div>
              
              <h1 className="text-[14vw] lg:text-[9vw] font-black tracking-tighter leading-[0.82] mb-10 uppercase italic">
                SENT<span className="text-cyan-400">RIX</span>
              </h1>

              <div className="flex flex-col md:flex-row gap-10 items-start md:items-center">
                <p className="text-xl text-gray-400 max-w-sm leading-relaxed font-medium">
                  Advanced AI-Powered Multi-Sector Monitoring. Real-time intelligence for Defence, Industry, and Smart Campuses.
                </p>
                <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link to="/login" className="group relative px-12 py-6 bg-cyan-500 text-black font-black rounded-2xl hover:bg-cyan-400 transition-all shadow-[0_0_60px_rgba(6,182,212,0.4)] overflow-hidden text-center block">
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        LAUNCH SENTRIX <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                      </span>
                      <motion.div 
                        className="absolute inset-0 bg-white/30"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.6 }}
                      />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block relative"
            >
              <div className="absolute inset-0 bg-cyan-500/10 blur-[120px] rounded-full animate-pulse" />
              <div className="relative z-10">
                <HeroVisual />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-5"
        >
          <span className="text-[10px] font-black tracking-[0.4em] uppercase text-white/20">Explore Intelligence</span>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 bg-zinc-950 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter italic uppercase">CORE CAPABILITIES</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto font-medium">
              Harnessing the power of advanced neural networks and edge computing to provide unprecedented situational awareness.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            <FeatureCard 
              icon={Eye} 
              title="AI Surveillance" 
              description="Real-time object detection, facial recognition, and behavioral analysis with zero latency."
            />
            <FeatureCard 
              icon={Activity} 
              title="Gas Detection" 
              description="Multi-spectrum gas sensing with predictive leak analysis and automated containment protocols."
            />
            <FeatureCard 
              icon={Zap} 
              title="Smart Alerts" 
              description="Intelligent notification engine that prioritizes threats and suggests tactical responses."
            />
            <FeatureCard 
              icon={Database} 
              title="Real-Time Dashboard" 
              description="Unified command center with live telemetry and interactive data visualization."
            />
            <FeatureCard 
              icon={Target} 
              title="Predictive Analysis" 
              description="ML-driven forecasting to identify potential security breaches before they occur."
            />
            <FeatureCard 
              icon={Cloud} 
              title="Edge + Cloud" 
              description="Seamless integration between local edge processing and global cloud intelligence."
            />
          </div>
        </div>
      </section>

      {/* Sectors Section */}
      <section id="sectors" className="py-32 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-10">
            <div>
              <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter italic uppercase">OPERATIONAL SECTORS</h2>
              <p className="text-xl text-gray-400 max-w-xl font-medium">
                Specialized monitoring environments tailored for specific mission requirements.
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to="/login" className="group px-8 py-4 bg-white/5 rounded-2xl text-white font-bold flex items-center gap-3 hover:bg-white/10 transition-all">
                Explore all sectors <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Link>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            <SectorCard 
              title="Defence"
              icon={Shield}
              path="/defence"
              color="cyan"
              description="Military-grade perimeter security, radar integration, and threat assessment."
            />
            <SectorCard 
              title="Industry"
              icon={Factory}
              path="/industry"
              color="amber"
              description="Industrial safety monitoring, gas detection, and worker health tracking."
            />
            <SectorCard 
              title="Campus"
              icon={GraduationCap}
              path="/campus"
              color="emerald"
              description="Smart campus security, attendance tracking, and intrusion detection."
            />
            <SectorCard 
              title="Live Stream"
              icon={Activity}
              path="/live"
              color="cyan"
              description="Real-time hardware telemetry, sensor gauges, and live location tracking."
            />
          </div>
        </div>
      </section>

      <AboutSection />

      {/* Footer */}
      <footer className="py-12 px-4 bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-cyan-400" />
            <span className="text-xl font-black tracking-tighter">SENTRIX</span>
          </div>
          <div className="text-gray-500 text-sm">
            © 2026 SENTRIX. ALL RIGHTS RESERVED.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">Twitter</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">LinkedIn</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
