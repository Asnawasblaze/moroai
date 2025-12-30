import React from 'react';
import { Link } from 'react-router-dom';
import { BentoGrid, BentoCard } from '../components/MagicBento';
import { Button } from '../components/ui/Button';
import { Shield, Eye, Lock, Zap, Activity, Smartphone } from 'lucide-react';

export const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent opacity-50 dark:opacity-20" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-sm font-medium border border-zinc-200 dark:border-zinc-700">
            Now available for Dashcams & Home CCTV
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-zinc-900 dark:text-white mb-8 tracking-tight">
            One Camera. <br/>
            <span className="text-brand-600 dark:text-brand-500">Infinite Intelligence.</span>
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Moro AI transforms your existing cameras into proactive security guards, safety monitors, and business analysts. 
            Toggle features on demand.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth">
              <Button size="lg" className="w-full sm:w-auto">Get Started Free</Button>
            </Link>
            <Link to="/docs">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Read Documentation</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Bento */}
      <section className="py-20 px-6 bg-zinc-50 dark:bg-zinc-950/50">
        <div className="max-w-7xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white">Modular AI Power</h2>
          <p className="text-zinc-500 mt-2">Activate only what you need, when you need it.</p>
        </div>
        
        <BentoGrid>
          <BentoCard
            colSpan={2}
            title="Total Home Security"
            description="Advanced human detection that knows your family from strangers. Includes 2-way talk and auto-siren."
            icon={<Shield size={24} />}
          >
             <div className="h-40 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg flex items-center justify-center overflow-hidden relative">
               <div className="absolute inset-0 grid grid-cols-4 gap-1 p-1 opacity-50">
                 <div className="bg-red-500/20 rounded animate-pulse"></div>
                 <div className="col-span-3 bg-zinc-200 dark:bg-zinc-700/50 rounded"></div>
               </div>
               <span className="z-10 bg-white dark:bg-black px-3 py-1 rounded-full text-xs font-mono shadow border dark:border-zinc-800">
                 DETECTED: UNKNOWN
               </span>
             </div>
          </BentoCard>

          <BentoCard
            title="Visual Intelligence"
            description="Identifies objects, pets, and assets. Get alerted if your bike moves or your dog leaves the yard."
            icon={<Eye size={24} />}
          />

          <BentoCard
            title="Threat Detection"
            description="Instantly detects fire, smoke, weapons, and aggressive behavior."
            icon={<Activity size={24} />}
          />

          <BentoCard
            colSpan={2}
            title="Road Safety Mode"
            description="Turn your phone or dashcam into an AI copilot. Distance alerts, crash detection, and SOS beacon."
            icon={<Smartphone size={24} />}
          >
             <div className="flex items-center gap-4 mt-2">
               <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                 <div className="h-full w-3/4 bg-green-500"></div>
               </div>
               <span className="text-xs font-mono text-zinc-500">DRIVER SAFETY SCORE: 98</span>
             </div>
          </BentoCard>
        </BentoGrid>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center bg-brand-600 rounded-3xl p-12 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
           <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 relative z-10">Ready to upgrade your vision?</h2>
           <Link to="/auth">
             <Button variant="secondary" size="lg" className="relative z-10">Create Free Account</Button>
           </Link>
        </div>
      </section>
    </div>
  );
};