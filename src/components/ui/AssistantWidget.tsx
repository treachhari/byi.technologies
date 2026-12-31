import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bot, Send, Copy, ChevronLeft } from 'lucide-react';
import { useLetsTalk } from '../../context/LetsTalkContext';

// Comprehensive BYI Engineering Knowledge Base
const KNOWLEDGE_BASE: Record<string, { answer: string, next: string[] }> = {
  'caps': { answer: 'We offer five core disciplines: 01 Benchmarking/Teardown, 02 Class-A Surfacing, 03 BiW/Chassis CAD, 04 CAE/NVH Validation, and 05 POC/Tooling. Which would you like to deep-dive into?', next: ['01', '02', '03', '04', '05'] },
  '01': { answer: '01 Benchmarking & Teardown: Competitor deconstruction, teardown matrices, mass/cost/packaging/material comparisons. Inputs needed: Reference products/targets.', next: ['scope', 'talk'] },
  '02': { answer: '02 Class-A Surfacing: Continuity/highlight/zebra diagnostics. Inputs: Design sketches or scan/mesh data. Deliverables: STEP/IGES, styling-to-engineering handoffs.', next: ['scope', 'talk'] },
  '03': { answer: '03 BiW/Chassis CAD: Stampings, closures, castings, extrusions, and subframes. Focus: Packaging and mounting interfaces.', next: ['scope', 'talk'] },
  '04': { answer: '04 CAE & NVH: Load paths, structural/durability, and frequency/acoustic refinement loops. Inputs: CAD files.', next: ['scope', 'talk'] },
  '05': { answer: '05 POC/Tooling: Prototypes, fixtures/jigs, DFM/DFA checks, and series-tooling readiness.', next: ['scope', 'talk'] },
  'scope': { answer: 'Engagement: Sprints, pods, or full programs. Prerequisites: CAD/scan files, packaging envelopes, targets, and volumes. We deliver DFM markups, FEA/NVH summaries, and exchange notes.', next: ['ip', 'talk'] },
  'ip': { answer: 'IP/Security: NDA-first workflow. All IP remains yours. Pricing/timelines require scoping to your specific assembly complexity. Secure file transfer initiated after NDA.', next: ['talk'] },
  'media': { answer: 'Find info on Home, Services, Industries, About (SURFACE STUDY 01), Careers, or Blog. Which section do you need?', next: ['talk'] },
  'talk': { answer: 'Ready to start? I can open our "Let\'s Talk" portal to connect you with our engineering lead.', next: [] }
};

export default function AssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<{ id: string, text: string }[]>([{ id: 'root', text: 'BYI Engineering Care. Select a category.' }]);
  const [input, setInput] = useState('');
  const { openModal } = useLetsTalk();

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = input;
    setInput('');
    setHistory(prev => [...prev, { id: 'user', text: userMessage }]);
    
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await res.json();
      setHistory(prev => [...prev, { id: 'bot', text: data.response || 'Connection issue. Please use Let\'s Talk.' }]);
    } catch {
      setHistory(prev => [...prev, { id: 'bot', text: 'I\'m having trouble reaching our concierge system. Please use the Let\'s Talk portal for direct assistance.' }]);
    }
  };

  const handleSelect = (id: string) => {
    if (id === 'talk') { openModal(); return; }
    setHistory(prev => [...prev, { id, text: KNOWLEDGE_BASE[id]?.answer || 'Processing...' }]);
  };

  const copySummary = () => navigator.clipboard.writeText(history.map(h => h.text).join('\n'));

  return (
    <div className="fixed bottom-6 right-6 z-[9990]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[340px] rounded-2xl bg-orbit-aubergine border border-acid-lime/20 shadow-2xl overflow-hidden flex flex-col h-[520px]"
          >
            <div className="p-4 border-b border-acid-lime/10 flex justify-between items-center bg-white/5">
                <span className="text-acid-lime font-display font-bold uppercase tracking-widest text-[10px]">BYI Engineering Care</span>
                <button onClick={() => setIsOpen(false)} className="text-porcelain/60 hover:text-acid-lime"><X size={16} /></button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {history.map((h, i) => (
                    <div key={i} className="text-sm text-porcelain/80 leading-relaxed bg-white/5 p-3 rounded-lg">{h.text}</div>
                ))}
                {history.length > 1 && (
                    <div className="flex gap-2">
                        <button onClick={() => setHistory([history[0]])} className="text-[10px] flex items-center gap-1 text-acid-lime/70"><ChevronLeft size={12}/> Back to Menu</button>
                        <button onClick={copySummary} className="text-[10px] flex items-center gap-1 text-acid-lime/70"><Copy size={12}/> Copy Summary</button>
                    </div>
                )}
            </div>

            {/* Category Tiles */}
            <div className="p-3 grid grid-cols-2 gap-2 border-t border-acid-lime/10">
                {Object.keys(KNOWLEDGE_BASE).slice(0,4).map(k => (
                    <button key={k} onClick={() => handleSelect(k)} className="p-2 text-[10px] text-porcelain/70 border border-acid-lime/10 hover:bg-acid-lime/10 rounded">{k.toUpperCase()}</button>
                ))}
                <button onClick={openModal} className="col-span-2 p-2 bg-acid-lime text-orbit-aubergine font-bold text-[10px] rounded">OPEN LET'S TALK</button>
            </div>

            <div className="p-2 border-t border-acid-lime/10 flex gap-2 bg-white/5">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} className="flex-1 bg-transparent border-none text-porcelain outline-none text-xs px-2" placeholder="Quick question (280 chars)..." />
                <button onClick={handleSend} className="text-acid-lime"><Send size={14}/></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setIsOpen(!isOpen)} className="h-14 w-14 rounded-full bg-acid-lime text-orbit-aubergine flex items-center justify-center shadow-lg hover:scale-105 transition-transform" aria-label="Open BYI Care">
        <Bot size={24} />
      </button>
    </div>
  );
}
