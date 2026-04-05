import React from 'react';
import { motion } from 'motion/react';
import { 
  Target, 
  Rocket, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Bell, 
  Linkedin, 
  Github,
  Mail,
  User
} from 'lucide-react';
import { cn } from '@/utils/cn';
import projectLead from '../img/project_Lead.jpeg';
import aiML from '../img/ai-ml.jpeg';
import webDev from '../img/web_dev.jpeg';
import iot from '../img/iot.jpeg';

const InfoCard = ({ icon: Icon, title, description, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -10, scale: 1.02 }}
    className="relative p-8 rounded-3xl bg-zinc-900/40 backdrop-blur-xl border border-white/5 group overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full group-hover:bg-cyan-500/20 transition-all duration-700" />
    
    <div className="w-14 h-14 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
      <Icon className="w-7 h-7 text-cyan-400" />
    </div>
    
    <h3 className="text-2xl font-black text-white mb-4 tracking-tight uppercase italic">{title}</h3>
    <p className="text-gray-400 leading-relaxed font-medium">{description}</p>
    
    {/* Border Glow Effect */}
    <div className="absolute inset-0 border border-cyan-500/0 group-hover:border-cyan-500/30 rounded-3xl transition-colors duration-500" />
  </motion.div>
);

const TeamCard = ({ name, role, isHighlighted, linkedin,github,image,delay }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.6 }}
    whileHover={{ y: -12 }}
    className={cn(
      "relative p-8 rounded-[2rem] bg-zinc-900/60 backdrop-blur-xl border transition-all duration-500 group overflow-hidden",
      isHighlighted ? "border-cyan-500/50 shadow-[0_0_40px_rgba(6,182,212,0.2)]" : "border-white/5"
    )}
  >
    {isHighlighted && (
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent" />
    )}
    
    <div className="relative z-10 flex flex-col items-center text-center">
      <div className={cn(
        "w-24 h-24 rounded-full flex items-center justify-center mb-6 relative",
        isHighlighted ? "bg-cyan-500/20" : "bg-white/5"
      )}>
        <img 
    src={image}
    alt={name}
    className="w-full h-full object-cover rounded-full border-2 border-cyan-500/20 group-hover:border-cyan-500/50 transition-all duration-500"
  />
        {/* <User className={cn("w-12 h-12", isHighlighted ? "text-cyan-400" : "text-gray-500")} /> */}
        {isHighlighted && (
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl" 
          />
        )}
      </div>
      
      <h4 className="text-xl font-black text-white mb-1 tracking-tight uppercase">{name}</h4>
      <p className={cn("text-sm font-bold mb-6 uppercase tracking-widest", isHighlighted ? "text-cyan-400" : "text-gray-500")}>
        {role}
      </p>
      
      <div className="flex gap-4">
        <motion.a 
          whileHover={{ scale: 1.2, color: '#22d3ee' }}
          href={linkedin} 
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-500 transition-colors"
        >
          <Linkedin className="w-5 h-5" />
        </motion.a>
        <motion.a 
          whileHover={{ scale: 1.2, color: '#22d3ee' }}
          href={github} 
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-500 transition-colors"
        >
          <Github className="w-5 h-5" />
        </motion.a>
      </div>
    </div>
    
    {/* Glow pulse for highlighted card */}
    {isHighlighted && (
      <div className="absolute -inset-1 bg-cyan-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    )}
  </motion.div>
);

export const AboutSection = () => {
  const capabilities = [
    { title: "Real-time surveillance", icon: ShieldCheck },
    { title: "AI threat detection", icon: Zap },
    { title: "Multi-sector monitoring", icon: Layers },
    { title: "Smart alert system", icon: Bell },
  ];

  const team = [
    { name: "Kundun Raj Singh", role: "Project Lead", isHighlighted: true, linkedin: "https://www.linkedin.com/in/kundan-raj-singh-714015283/", github: "https://github.com/kundansinghrajput16", image: projectLead },
    { name: "Roshni Kumari", role: "AI-ML Lead", isHighlighted: true, linkedin: "https://www.linkedin.com/in/roshni-sah-6336bb2a7/", github: "https://github.com/Roshni-Sah", image: aiML },
    { name: "Arijita Paria", role: "Web Developer", isHighlighted: true, linkedin: "https://www.linkedin.com/in/arijita-paria-503a35383", github: "https://github.com/20pari57", image: webDev },
    { name: "Sumit Pal", role: "Hardware & IOT", isHighlighted: true, linkedin: "https://www.linkedin.com/in/sumit-pal-40511a339", github: "https://github.com/InnovativeSumit", image: iot },
  ];

  return (
    <section id="about" className="py-32 px-6 relative overflow-hidden bg-black">
      {/* Background Radar/Grid Animation */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-cyan-500/10 rounded-full"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1/2 bg-gradient-to-b from-cyan-500/40 to-transparent origin-bottom" />
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Hero / Intro Section */}
        <div className="text-center mb-32">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-6xl md:text-8xl font-black mb-6 tracking-tighter italic uppercase text-white relative inline-block"
          >
            About <span className="text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">SENTRIX</span>
            <motion.div 
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -inset-4 bg-cyan-500/5 blur-2xl -z-10 rounded-full" 
            />
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-cyan-400 font-black tracking-[0.3em] uppercase mb-8 text-sm md:text-base"
          >
            AI-Powered Multi-Sector Monitoring System
          </motion.p>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto font-medium leading-relaxed"
          >
            SENTRIX is a next-generation intelligence platform designed to secure complex environments 
            through advanced neural networks and real-time data fusion.
          </motion.p>
        </div>

        {/* Vision, Mission, Technology */}
        <div className="grid md:grid-cols-3 gap-8 mb-40">
          <InfoCard 
            icon={Target}
            title="Our Vision"
            description="Building intelligent and secure environments using AI to redefine global safety standards."
            delay={0.1}
          />
          <InfoCard 
            icon={Rocket}
            title="Our Mission"
            description="Deliver real-time monitoring and threat detection solutions that empower decision-makers."
            delay={0.2}
          />
          <InfoCard 
            icon={Cpu}
            title="Our Technology"
            description="A cutting-edge fusion of AI, IoT, Cloud infrastructure, and high-velocity real-time analytics."
            delay={0.3}
          />
        </div>

        {/* What SENTRIX Does */}
        <div className="mb-40">
          <div className="flex flex-col md:flex-row gap-20 items-center">
            <div className="flex-1">
              <h3 className="text-4xl md:text-6xl font-black mb-12 tracking-tighter italic uppercase text-white">
                OPERATIONAL <span className="text-cyan-400">SCOPE</span>
              </h3>
              <div className="space-y-8">
                {capabilities.map((item, idx) => (
                  <motion.div 
                    key={item.title}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center gap-6 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-black transition-all duration-500">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold text-gray-300 group-hover:text-white transition-colors">
                      {item.title}
                    </span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-500/20 to-transparent hidden md:block" />
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="absolute inset-0 bg-cyan-500/10 blur-[100px] rounded-full animate-pulse" />
              <div className="relative p-8 rounded-[3rem] bg-zinc-900/40 border border-white/5 backdrop-blur-2xl">
                <div className="aspect-square rounded-[2rem] bg-black/40 flex items-center justify-center overflow-hidden border border-cyan-500/20">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, 0]
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="relative"
                  >
                    <ShieldCheck className="w-40 h-40 text-cyan-400/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 bg-cyan-500/40 blur-3xl animate-pulse" />
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Previous Work / Milestones */}
        <div className="mb-40">
          <div className="text-center mb-20">
            <h3 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter italic uppercase text-white">
              PROVEN <span className="text-cyan-400">EXPERTISE</span>
            </h3>
            <p className="text-gray-400 font-medium">Delivering security excellence across diverse environments.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-8 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-xl group"
            >
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-white mb-2 uppercase italic">Strategic Border Monitoring</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Deployed a multi-sensor radar and AI surveillance system for high-altitude perimeter security, 
                    reducing response times by 40%.
                  </p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-8 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-xl group"
            >
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-white mb-2 uppercase italic">Industrial Safety Grid</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Integrated real-time gas detection and worker health tracking for a Tier-1 manufacturing facility, 
                    achieving zero safety incidents over 12 months.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-40">
          <div className="text-center mb-20">
            <h3 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter italic uppercase text-white">
              MEET OUR <span className="text-cyan-400">TEAM</span>
            </h3>
            <div className="w-24 h-1 bg-cyan-500 mx-auto rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, idx) => (
              <TeamCard 
                key={member.name}
                {...member}
                delay={idx * 0.1}
              />
            ))}
          </div>
        </div>

        {/* Contact / CTA Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative p-12 md:p-20 rounded-[3rem] bg-gradient-to-br from-zinc-900 to-black border border-white/5 overflow-hidden text-center"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
          <div className="relative z-10">
            <h3 className="text-3xl md:text-5xl font-black text-white mb-8 tracking-tight uppercase italic">
              Want to collaborate or learn more?
            </h3>
            <motion.button
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 0 40px rgba(34, 211, 238, 0.4)'
              }}
              whileTap={{ scale: 0.95 }}
              className="px-12 py-5 bg-cyan-500 text-black font-black rounded-2xl transition-all uppercase tracking-widest text-lg"
            >
              Contact Us
            </motion.button>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full" />
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full" />
        </motion.div>
      </div>
    </section>
  );
};
