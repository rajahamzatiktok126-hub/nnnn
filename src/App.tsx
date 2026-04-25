/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Cpu, 
  Zap, 
  Gauge, 
  ShieldCheck, 
  ArrowRight, 
  X, 
  Info,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { CARS } from './constants';
import { Car } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const categories = ['All', 'Sports', 'Electric', 'SUV', 'Luxury'];

  const filteredCars = useMemo(() => {
    return CARS.filter(car => {
      const matchCategory = selectedCategory === 'All' || car.category === selectedCategory;
      const matchSearch = car.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          car.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const generateAiInsight = async (car: Car) => {
    setIsGenerating(true);
    setAiInsight(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a short, exciting, and technical "expert review" snippet (max 60 words) for the ${car.brand} ${car.name}. Highlight its ${car.category} nature and these specs: ${car.specs.hp}hp, ${car.specs.acceleration} 0-60. Use a professional automotive journalist tone.`,
      });
      setAiInsight(response.text || "Insight unavailable at the moment.");
    } catch (error) {
      console.error("AI Generation Error:", error);
      setAiInsight("Unable to generate AI insights.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (selectedCar) {
      generateAiInsight(selectedCar);
    }
  }, [selectedCar]);

  return (
    <div className="flex h-screen bg-[#050505] text-[#e0e0e0] font-sans overflow-hidden">
      {/* Side Navigation Rail */}
      <nav className="w-20 h-full bg-[#0a0a0a] border-r border-[#1a1a1a] flex flex-col items-center py-8 space-y-12 shrink-0">
        <div className="w-10 h-10 bg-[#D4AF37] rounded-full flex items-center justify-center mb-4">
          <div className="w-4 h-4 bg-[#050505] rotate-45"></div>
        </div>
        
        <div className="flex flex-col space-y-8 items-center flex-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`group relative flex items-center justify-center p-2 transition-all ${
                cat === selectedCategory ? 'text-[#D4AF37]' : 'text-[#e0e0e0]/30 hover:text-[#e0e0e0]'
              }`}
              title={cat}
            >
              <div className="text-[10px] font-bold uppercase tracking-tighter vertical-text h-20 origin-center rotate-180" style={{ writingMode: 'vertical-rl' }}>
                {cat}
              </div>
              {cat === selectedCategory && (
                <motion.div layoutId="nav-pill" className="absolute right-[-1.25rem] w-1 h-8 bg-[#D4AF37] rounded-l" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-auto opacity-40 hover:opacity-100 transition-opacity">
           <div className="p-3 border border-white/10 rounded-full">
             <ShieldCheck className="w-5 h-5" />
           </div>
        </div>
      </nav>

      {/* Main Explorer Surface */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header Dashboard */}
        <header className="p-10 flex justify-between items-end border-b border-[#1a1a1a]">
          <div>
            <h1 className="text-4xl font-serif italic text-[#D4AF37] mb-1 tracking-tight">The Curated Fleet</h1>
            <p className="text-[10px] tracking-[0.4em] uppercase opacity-40 font-bold">Catalog Status: Synchronized</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group flex items-center px-4 bg-[#0d0d0d] border border-[#1a1a1a] rounded-full h-12">
              <Search className="w-4 h-4 text-[#D4AF37]/40 mr-3" />
              <input
                type="text"
                placeholder="Search Chassis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-xs focus:outline-none w-48 font-mono text-[#D4AF37]"
              />
            </div>
            <div className="text-right hidden sm:block">
              <div className="text-3xl font-light mb-1 font-serif italic">Car<span className="text-[#D4AF37]">Scape</span></div>
              <p className="text-[9px] tracking-widest uppercase opacity-30 font-bold">Global Archive</p>
            </div>
          </div>
        </header>

        {/* Content Grid */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <AnimatePresence mode="popLayout">
              {filteredCars.map((car, index) => (
                <motion.div
                  key={car.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedCar(car)}
                  className="group cursor-pointer space-y-4"
                >
                  <div className="aspect-[16/10] bg-[#0d0d0d] border border-[#1a1a1a] p-1 group-hover:border-[#D4AF37]/30 transition-colors">
                    <div className="relative w-full h-full overflow-hidden">
                      <img 
                        src={car.imageUrl} 
                        alt={car.name}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-60" />
                      <div className="absolute bottom-4 left-4">
                        <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#D4AF37] mb-1">{car.brand}</div>
                        <h3 className="text-xl font-serif italic tracking-tight">{car.name}</h3>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center px-2">
                    <div className="flex gap-4">
                       <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-widest opacity-30">Power</span>
                        <span className="text-sm font-mono text-[#D4AF37]/80">{car.specs.hp}hp</span>
                       </div>
                       <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-widest opacity-30">0-60</span>
                        <span className="text-sm font-mono text-[#D4AF37]/80">{car.specs.acceleration}</span>
                       </div>
                    </div>
                    <div className="text-lg font-light italic font-serif text-[#D4AF37]">{car.price}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Right Intelligence Panel */}
      <aside className="w-[320px] bg-[#080808] border-l border-[#1a1a1a] flex flex-col shrink-0 overflow-y-auto">
        <AnimatePresence mode="wait">
          {selectedCar ? (
            <motion.div
              key={selectedCar.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1 flex flex-col"
            >
              {/* Car Visual Brief */}
              <div className="p-8 border-b border-[#1a1a1a]">
                <div className="text-[10px] uppercase tracking-[0.2em] opacity-30 mb-6">Active Document</div>
                <div className="flex items-start gap-4 mb-8">
                  <div className="w-12 h-12 flex items-center justify-center border border-[#D4AF37] text-[#D4AF37] shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-serif italic text-[#D4AF37]">{selectedCar.name}</div>
                    <div className="text-xs opacity-60 uppercase tracking-widest">{selectedCar.brand} Series</div>
                  </div>
                </div>
                
                <div className="space-y-6">
                   <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-lg p-5">
                      <div className="text-[9px] uppercase tracking-widest opacity-30 mb-2">Technical Overview</div>
                      <p className="text-xs leading-relaxed opacity-60 italic">"{selectedCar.description}"</p>
                   </div>
                </div>
              </div>

              {/* Intelligence Section */}
              <div className="flex-1 p-8 space-y-10">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] opacity-30">AI Neural Analysis</div>
                    <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                  <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-sm p-4 relative min-h-[120px]">
                    {isGenerating ? (
                      <div className="flex items-center justify-center h-full gap-2 opacity-50">
                        <div className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full animate-ping" />
                        <span className="text-[10px] uppercase tracking-widest font-mono">Synthesizing...</span>
                      </div>
                    ) : (
                      <p className="text-[11px] font-mono leading-relaxed text-[#D4AF37]/90 italic">
                        {aiInsight}
                      </p>
                    )}
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#D4AF37]/20" />
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#D4AF37]/20" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   {selectedCar.features.slice(0, 4).map(f => (
                     <div key={f} className="flex flex-col p-3 bg-[#0d0d0d] border border-[#1a1a1a] rounded">
                        <span className="text-[8px] uppercase tracking-widest opacity-30 mb-1">Feature</span>
                        <span className="text-[10px] font-bold opacity-60 truncate">{f}</span>
                     </div>
                   ))}
                </div>

                <button className="w-full bg-[#D4AF37] text-[#050505] h-12 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white transition-all transform hover:-translate-y-px">
                  Initiate Order
                </button>
              </div>

              <div className="p-8 border-t border-[#1a1a1a] text-center">
                 <div className="text-2xl font-light tracking-widest font-serif italic text-white/40">
                   {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   <span className="text-xs opacity-30 ml-1">GMT</span>
                 </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-20 text-center">
               <div className="w-20 h-20 border border-white/20 rounded-full flex items-center justify-center mb-6">
                 <Info className="w-8 h-8" />
               </div>
               <p className="text-xs uppercase tracking-widest leading-loose">Select a vehicle<br />from the archive to<br />view intelligence</p>
            </div>
          )}
        </AnimatePresence>
      </aside>

      {/* Global CSS for Vertical Text */}
      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0a0a0a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1a1a1a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D4AF3720;
        }
      `}</style>
    </div>
  );
}
