import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, GitBranch, GitMerge, Activity, 
  Filter, Minimize2, Maximize2, RefreshCcw, 
  Map, Network, Fingerprint
} from 'lucide-react';

declare global {
  interface Window {
    mermaid: any;
  }
}

// 1. Mermaid Diagram Wrapper (The "Rendered" Diagram)
export const MermaidDiagram: React.FC<{ chart: string, title?: string }> = ({ chart, title }) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (ref.current && window.mermaid) {
            window.mermaid.run({
                nodes: [ref.current],
            });
        }
    }, [chart]);

    return (
        <div className="my-10 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {title && <h4 className="font-serif font-bold text-slate-700 mb-4 text-center">{title}</h4>}
            <div className="mermaid flex justify-center" ref={ref}>
                {chart}
            </div>
        </div>
    );
};

// 2. Decision Compass (Original)
export const DecisionCompass: React.FC = () => {
    const [angle, setAngle] = useState(0);
    const [label, setLabel] = useState("Intuition");

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        // Calculate angle in degrees
        const deg = Math.atan2(y, x) * (180 / Math.PI) + 90;
        setAngle(deg);

        // Determine quadrant label
        if (x > 0 && y < 0) setLabel("Données");
        else if (x > 0 && y > 0) setLabel("Action");
        else if (x < 0 && y > 0) setLabel("Repos");
        else setLabel("Intuition");
    };

    return (
        <div className="flex flex-col items-center my-12">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Compass className="text-salmon-400"/> Boussole Décisionnelle
            </h4>
            <div 
                onMouseMove={handleMouseMove}
                className="relative w-64 h-64 rounded-full border-4 border-slate-100 bg-white shadow-lg cursor-crosshair flex items-center justify-center overflow-hidden"
            >
                {/* Quadrants */}
                <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-skysoft-50 border-l border-b border-slate-50"></div>
                <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-salmon-50 border-l border-t border-slate-50"></div>
                <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-cream-100 border-r border-t border-slate-50"></div>
                <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-white border-r border-b border-slate-50"></div>

                {/* Labels */}
                <span className="absolute top-4 font-bold text-[10px] uppercase text-slate-400">Nord (Raison)</span>
                <span className="absolute bottom-4 font-bold text-[10px] uppercase text-slate-400">Sud (Corps)</span>
                <span className="absolute left-4 font-bold text-[10px] uppercase text-slate-400">Ouest</span>
                <span className="absolute right-4 font-bold text-[10px] uppercase text-slate-400">Est</span>

                {/* Needle */}
                <div 
                    className="absolute w-1 h-28 bg-slate-800 rounded-full origin-bottom top-[calc(50%-7rem)] transition-transform duration-100 ease-out z-10"
                    style={{ transform: `rotate(${angle}deg)` }}
                >
                    <div className="w-3 h-3 bg-salmon-400 rounded-full absolute -top-1 left-1/2 -translate-x-1/2 shadow-sm"></div>
                </div>
                <div className="w-4 h-4 bg-slate-800 rounded-full z-20"></div>
            </div>
            <p className="mt-4 font-serif text-lg text-slate-600">Direction : <span className="text-salmon-500 font-bold">{label}</span></p>
        </div>
    )
}

// 3. Complexity Reducer (Original)
export const ComplexityReducer: React.FC = () => {
    const [simplicity, setSimplicity] = useState(0);

    return (
        <div className="bg-slate-900 text-white rounded-3xl p-8 my-10 relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
                <h4 className="font-bold flex items-center gap-2"><Filter size={18} className="text-skysoft-300"/> Réducteur de Complexité</h4>
                <span className="text-xs font-mono text-slate-400">{simplicity}% Simplifié</span>
            </div>

            <div className="h-40 relative w-full mb-6">
                {/* Complex Lines */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                    {/* Chaotic Paths */}
                    <path d="M0,25 Q10,5 20,45 T40,10 T60,40 T80,5 T100,25" fill="none" stroke="#475569" strokeWidth="0.5" style={{ opacity: 1 - simplicity/100 }} />
                    <path d="M0,25 Q15,45 30,5 T50,45 T70,10 T90,40 T100,25" fill="none" stroke="#475569" strokeWidth="0.5" style={{ opacity: 1 - simplicity/100 }} />
                    <path d="M0,25 Q25,0 50,50 T100,25" fill="none" stroke="#334155" strokeWidth="0.5" style={{ opacity: 1 - simplicity/100 }} />
                    
                    {/* The Simple Path */}
                    <path 
                        d="M0,25 L100,25" 
                        fill="none" 
                        stroke="#75BBA8" 
                        strokeWidth={0.5 + (simplicity/50)} 
                        strokeDasharray="1 1"
                        style={{ opacity: 0.2 + (simplicity/120) }}
                    />
                     <path 
                        d="M0,25 Q50,25 100,25" 
                        fill="none" 
                        stroke="#B5EAD7" 
                        strokeWidth="1" 
                        style={{ opacity: simplicity/100, transform: `scaleY(${1 - simplicity/200})` }}
                    />
                </svg>
                
                {/* Nodes that disappear */}
                <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-salmon-400 rounded-full transition-all duration-500" style={{ opacity: 1 - simplicity/80, transform: `scale(${1 - simplicity/100})` }}></div>
                <div className="absolute bottom-1/4 right-1/3 w-3 h-3 bg-skysoft-400 rounded-full transition-all duration-500" style={{ opacity: 1 - simplicity/80, transform: `scale(${1 - simplicity/100})` }}></div>
            </div>

            <input 
                type="range" 
                min="0" 
                max="100" 
                value={simplicity} 
                onChange={(e) => setSimplicity(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-full appearance-none cursor-pointer accent-skysoft-400 relative z-10"
            />
            <p className="mt-4 text-center text-xs text-slate-400 h-4">
                {simplicity < 30 ? "Trop de bruit..." : simplicity > 80 ? "Clarté absolue." : "On commence à y voir clair."}
            </p>
        </div>
    )
}

// 4. Feedback Loop Circle (Original)
export const FeedbackLoopCircle: React.FC = () => {
    return (
        <div className="flex flex-col items-center my-12">
            <h4 className="font-bold text-slate-700 mb-8">La Boucle Régénérative</h4>
            <div className="relative w-64 h-64">
                {/* Rotating Ring */}
                <div className="absolute inset-0 border-4 border-transparent border-t-skysoft-300 border-r-salmon-300 rounded-full animate-[spin_8s_linear_infinite]"></div>
                <div className="absolute inset-4 border-2 border-slate-100 rounded-full"></div>
                
                {/* Nodes */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-xl shadow-sm border border-skysoft-200 text-xs font-bold text-skysoft-600">Action</div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-white p-2 rounded-xl shadow-sm border border-salmon-200 text-xs font-bold text-salmon-500">Repos</div>
                <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-xl shadow-sm border border-slate-200 text-xs font-bold text-slate-500">Observation</div>
                <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-xl shadow-sm border border-cream-300 text-xs font-bold text-slate-600">Feedback</div>

                {/* Center Content */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-cream-100 to-white rounded-full flex flex-col items-center justify-center shadow-inner">
                        <RefreshCcw className="text-slate-300 mb-1" size={24}/>
                        <span className="text-[10px] font-bold text-slate-400">CROISSANCE</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 5. Layered Context Map (Original)
export const LayeredContextMap: React.FC = () => {
    const [activeLayer, setActiveLayer] = useState(0); // 0: Moi, 1: Business, 2: Monde

    return (
        <div className="my-12 perspective-1000 group">
            <div className="flex justify-center gap-4 mb-8">
                <button onClick={() => setActiveLayer(0)} className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${activeLayer === 0 ? 'bg-salmon-400 text-white' : 'bg-slate-100 text-slate-400'}`}>Moi</button>
                <button onClick={() => setActiveLayer(1)} className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${activeLayer === 1 ? 'bg-skysoft-400 text-white' : 'bg-slate-100 text-slate-400'}`}>Business</button>
                <button onClick={() => setActiveLayer(2)} className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${activeLayer === 2 ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-400'}`}>Monde</button>
            </div>

            <div className="relative h-64 w-64 mx-auto transform-style-3d transition-transform duration-700 rotate-x-20 rotate-y-20 hover:rotate-x-10 hover:rotate-y-40">
                {/* Layer 3: World */}
                <div 
                    className={`absolute inset-0 bg-slate-800/90 rounded-2xl border border-slate-600 flex items-center justify-center transition-all duration-500 transform ${activeLayer === 2 ? 'translate-z-12 opacity-100' : 'translate-z-0 opacity-20'}`}
                >
                    <Network className="text-slate-500 w-32 h-32 opacity-20" />
                    <span className="absolute bottom-2 right-2 text-xs font-bold text-slate-500">ECOSYSTEME</span>
                </div>

                {/* Layer 2: Business */}
                <div 
                    className={`absolute inset-0 bg-skysoft-100/90 rounded-2xl border border-skysoft-200 flex items-center justify-center transition-all duration-500 transform ${activeLayer === 1 ? 'translate-z-24 opacity-100' : activeLayer > 1 ? 'translate-z-6 opacity-40' : 'translate-z-6 opacity-20'}`}
                >
                    <Activity className="text-skysoft-300 w-24 h-24 opacity-40" />
                    <span className="absolute bottom-2 right-2 text-xs font-bold text-skysoft-500">PROJET</span>
                </div>

                {/* Layer 1: Self */}
                <div 
                    className={`absolute inset-0 bg-salmon-50/95 rounded-2xl border border-salmon-200 flex items-center justify-center shadow-xl transition-all duration-500 transform ${activeLayer === 0 ? 'translate-z-36 opacity-100' : 'translate-z-12 opacity-60'}`}
                >
                    <Fingerprint className="text-salmon-300 w-16 h-16" />
                    <span className="absolute bottom-2 right-2 text-xs font-bold text-salmon-400">SOI</span>
                </div>
            </div>
            <p className="text-center mt-12 text-xs text-slate-400">Tout est connecté, mais distinct.</p>
        </div>
    )
}