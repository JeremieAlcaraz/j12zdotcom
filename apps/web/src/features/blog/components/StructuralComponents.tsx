import React, { useState, useEffect, useRef } from 'react';
import { 
  Share2, Radio, GitMerge, Archive, 
  Grid, AlignCenter, Zap, Database,
  ArrowRight, Box, FileText
} from 'lucide-react';

// 1. Concept Constellation (Connecting Ideas)
export const ConceptConstellation: React.FC = () => {
    const [nodes, setNodes] = useState([
        { id: 1, x: 20, y: 30, label: "Idée A" },
        { id: 2, x: 50, y: 70, label: "Projet B" },
        { id: 3, x: 80, y: 40, label: "Note C" },
        { id: 4, x: 40, y: 20, label: "Source D" },
    ]);
    const [connections, setConnections] = useState<[number, number][]>([]);
    const [selected, setSelected] = useState<number | null>(null);

    const handleNodeClick = (id: number) => {
        if (selected === null) {
            setSelected(id);
        } else if (selected === id) {
            setSelected(null);
        } else {
            // Check if connection exists
            const exists = connections.some(c => (c[0] === selected && c[1] === id) || (c[0] === id && c[1] === selected));
            if (!exists) {
                setConnections([...connections, [selected, id]]);
            }
            setSelected(null);
        }
    };

    return (
        <div className="bg-slate-900 rounded-3xl p-8 my-10 relative overflow-hidden min-h-[300px] select-none">
            <h4 className="text-white font-bold mb-4 flex items-center gap-2 relative z-10 pointer-events-none">
                <Share2 size={18} className="text-salmon-400"/> Constellation de Pensée
            </h4>
            <p className="text-slate-400 text-xs mb-8 pointer-events-none">Cliquez sur deux points pour créer une connexion.</p>

            <div className="absolute inset-0">
                <svg className="w-full h-full">
                    {connections.map(([a, b], i) => {
                        const nodeA = nodes.find(n => n.id === a)!;
                        const nodeB = nodes.find(n => n.id === b)!;
                        return (
                            <line 
                                key={i}
                                x1={`${nodeA.x}%`} y1={`${nodeA.y}%`}
                                x2={`${nodeB.x}%`} y2={`${nodeB.y}%`}
                                stroke="#FF9AA2" strokeWidth="2" strokeOpacity="0.6"
                                className="animate-draw"
                            />
                        );
                    })}
                    {selected && nodes.map(n => n.id !== selected && (
                         <line 
                            key={`guide-${n.id}`}
                            x1={`${nodes.find(no => no.id === selected)!.x}%`} y1={`${nodes.find(no => no.id === selected)!.y}%`}
                            x2={`${n.x}%`} y2={`${n.y}%`}
                            stroke="#ffffff" strokeWidth="1" strokeOpacity="0.1" strokeDasharray="4 4"
                        />
                    ))}
                </svg>
                
                {nodes.map(node => (
                    <div 
                        key={node.id}
                        onClick={() => handleNodeClick(node.id)}
                        className={`absolute w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 ${selected === node.id ? 'bg-salmon-400 shadow-[0_0_15px_rgba(255,154,162,0.8)]' : 'bg-slate-700 hover:bg-slate-600'}`}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    >
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                        <span className="absolute top-14 text-xs text-slate-300 font-bold whitespace-nowrap">{node.label}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 2. Signal Tuner (Filtering Noise)
export const SignalTuner: React.FC = () => {
    const [freq, setFreq] = useState(10); // 0 to 100
    const isTuned = freq > 85 && freq < 95;

    return (
        <div className="bg-cream-100 rounded-3xl p-8 my-10 border border-slate-200 shadow-sm flex flex-col items-center">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Radio size={18} className="text-skysoft-500"/> Tuner de Fréquence
            </h4>

            {/* Visualizer Screen */}
            <div className="w-full h-32 bg-slate-800 rounded-xl mb-8 flex items-center justify-center overflow-hidden relative border-4 border-slate-300">
                <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '10px 10px'}}></div>
                
                {isTuned ? (
                    <svg className="w-full h-20 animate-fade-in" viewBox="0 0 200 50">
                        <path d="M0,25 Q50,5 100,25 T200,25" fill="none" stroke="#B5EAD7" strokeWidth="4" />
                    </svg>
                ) : (
                    <div className="flex items-center justify-center w-full h-full">
                        {/* Static Noise Simulation */}
                        <div className="w-full h-full relative overflow-hidden">
                            {Array.from({length: 20}).map((_, i) => (
                                <div 
                                    key={i}
                                    className="absolute bg-slate-600/50 w-full h-[2px]"
                                    style={{
                                        top: `${Math.random() * 100}%`,
                                        transform: `rotate(${Math.random() * 10 - 5}deg)`,
                                        opacity: Math.random()
                                    }}
                                ></div>
                            ))}
                            <p className="absolute inset-0 flex items-center justify-center text-slate-500 font-mono font-bold tracking-widest opacity-50">NO SIGNAL</p>
                        </div>
                    </div>
                )}
            </div>

            {/* The Knob */}
            <div className="relative w-32 h-32">
                <div 
                    className="w-full h-full rounded-full bg-gradient-to-b from-white to-slate-100 shadow-lg border border-slate-200 flex items-center justify-center cursor-ew-resize active:cursor-grabbing"
                    style={{ transform: `rotate(${(freq * 3.6) - 180}deg)` }}
                >
                    <div className="absolute top-2 w-2 h-4 bg-salmon-400 rounded-full shadow-inner"></div>
                    <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-100 shadow-inner"></div>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={freq} 
                    onChange={(e) => setFreq(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
            </div>
            
            <p className="mt-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
                {isTuned ? "Signal Clair (90.0 MHz)" : "Recherche..."}
            </p>
        </div>
    )
}

// 3. Logic Gate Flow (Conditional Logic)
export const LogicGateFlow: React.FC = () => {
    const [energy, setEnergy] = useState(true);
    const [time, setTime] = useState(false);
    
    // AND Gate logic
    const output = energy && time;

    return (
        <div className="my-12">
            <h4 className="font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <GitMerge size={18} className="text-slate-400"/> Circuit de Décision (Porte ET)
            </h4>
            
            <div className="flex items-center justify-center gap-4 md:gap-8">
                {/* Inputs */}
                <div className="flex flex-col gap-8">
                    <div 
                        onClick={() => setEnergy(!energy)}
                        className={`px-4 py-3 rounded-xl border-2 cursor-pointer transition-all w-32 text-center text-xs font-bold ${energy ? 'bg-salmon-100 border-salmon-400 text-salmon-600' : 'bg-white border-slate-200 text-slate-400'}`}
                    >
                        Énergie ?
                        <div className={`mt-1 text-[10px] uppercase ${energy ? 'text-salmon-500' : 'text-slate-300'}`}>{energy ? 'Haute' : 'Basse'}</div>
                    </div>
                    <div 
                        onClick={() => setTime(!time)}
                        className={`px-4 py-3 rounded-xl border-2 cursor-pointer transition-all w-32 text-center text-xs font-bold ${time ? 'bg-skysoft-100 border-skysoft-400 text-skysoft-600' : 'bg-white border-slate-200 text-slate-400'}`}
                    >
                        Temps ?
                        <div className={`mt-1 text-[10px] uppercase ${time ? 'text-skysoft-500' : 'text-slate-300'}`}>{time ? '> 1h' : '< 1h'}</div>
                    </div>
                </div>

                {/* The Logic Gate Visual */}
                <div className="relative w-24 h-40 flex items-center justify-center">
                    {/* Wires */}
                    <div className={`absolute top-[25%] left-0 w-1/2 h-1 transition-colors duration-300 ${energy ? 'bg-salmon-300' : 'bg-slate-200'}`}></div>
                    <div className={`absolute bottom-[25%] left-0 w-1/2 h-1 transition-colors duration-300 ${time ? 'bg-skysoft-300' : 'bg-slate-200'}`}></div>
                    
                    {/* The Gate */}
                    <div className="relative z-10 w-12 h-24 bg-slate-800 rounded-r-full border-l-2 border-slate-600 flex items-center justify-center shadow-lg">
                        <span className="text-white font-mono text-xs">&</span>
                    </div>

                    {/* Output Wire */}
                    <div className={`absolute top-1/2 right-0 w-1/2 h-1 -translate-y-1/2 transition-colors duration-300 ${output ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]' : 'bg-slate-200'}`}></div>
                </div>

                {/* Output */}
                <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${output ? 'bg-green-100 border-green-400 scale-110 shadow-xl' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
                    <div className="text-center">
                        <Zap size={24} className={`mx-auto mb-2 ${output ? 'text-green-500 fill-current' : 'text-slate-300'}`} />
                        <span className={`text-xs font-bold uppercase ${output ? 'text-green-600' : 'text-slate-400'}`}>
                            {output ? "Créer !" : "Repos"}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 4. Zettelkasten Drawer (Categorization)
export const ZettelkastenDrawer: React.FC = () => {
    const [items, setItems] = useState([
        {id: 1, type: 'start'},
    ]);
    const [counts, setCounts] = useState({ archive: 0, project: 0, ref: 0 });

    const sort = (type: 'archive' | 'project' | 'ref') => {
        setCounts(prev => ({...prev, [type]: prev[type] + 1}));
        // Reset item animation
        setItems([]);
        setTimeout(() => setItems([{id: Date.now(), type: 'start'}]), 300);
    };

    return (
        <div className="bg-white rounded-3xl p-8 my-10 border border-slate-100 shadow-sm">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <Database size={18} className="text-slate-400"/> Trieur d'Information
            </h4>

            <div className="flex justify-center mb-12 h-16 relative">
                {items.map(item => (
                    <div key={item.id} className="absolute top-0 animate-bounce-short bg-white border-2 border-slate-800 p-3 rounded-lg shadow-md flex items-center gap-2 z-10">
                        <FileText size={16} className="text-slate-500"/>
                        <span className="text-xs font-bold text-slate-700">Idée Brute</span>
                    </div>
                ))}
                {items.length === 0 && <div className="text-xs text-slate-300 italic mt-4">Traitement...</div>}
            </div>

            <div className="grid grid-cols-3 gap-4">
                <button onClick={() => sort('archive')} className="group flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Archive size={20} className="text-slate-500"/>
                    </div>
                    <div className="text-center">
                        <span className="text-xs font-bold text-slate-600 block">Archive</span>
                        <span className="text-[10px] text-slate-400">{counts.archive} notes</span>
                    </div>
                </button>

                <button onClick={() => sort('project')} className="group flex flex-col items-center gap-3 p-4 rounded-xl border border-salmon-100 hover:bg-salmon-50 transition-colors">
                    <div className="w-12 h-12 bg-salmon-200 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Zap size={20} className="text-salmon-500"/>
                    </div>
                    <div className="text-center">
                        <span className="text-xs font-bold text-salmon-600 block">Projet</span>
                        <span className="text-[10px] text-salmon-400">{counts.project} notes</span>
                    </div>
                </button>

                <button onClick={() => sort('ref')} className="group flex flex-col items-center gap-3 p-4 rounded-xl border border-skysoft-100 hover:bg-skysoft-50 transition-colors">
                    <div className="w-12 h-12 bg-skysoft-200 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Box size={20} className="text-skysoft-500"/>
                    </div>
                    <div className="text-center">
                        <span className="text-xs font-bold text-skysoft-600 block">Référence</span>
                        <span className="text-[10px] text-skysoft-400">{counts.ref} notes</span>
                    </div>
                </button>
            </div>
        </div>
    )
}

// 5. Entropy Slider (Chaos vs Order)
export const EntropySlider: React.FC = () => {
    const [entropy, setEntropy] = useState(50); // 0 (Order) to 100 (Chaos)

    // Pre-calculate random positions for chaos
    const boxes = Array.from({length: 16}).map((_, i) => ({
        id: i,
        // Grid position (Order)
        gx: (i % 4) * 25, 
        gy: Math.floor(i / 4) * 25,
        // Random position (Chaos) - simplified deterministic random
        rx: ((i * 137) % 90), 
        ry: ((i * 43) % 90),
        r: ((i * 7) % 360) 
    }));

    return (
        <div className="my-12">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <Grid size={18} className="text-salmon-400"/> Jauge d'Entropie
            </h4>

            <div className="relative w-64 h-64 mx-auto bg-slate-50 border border-slate-200 rounded-xl mb-8 overflow-hidden">
                {boxes.map(b => {
                    // Interpolate between grid and random
                    const pct = entropy / 100;
                    const x = b.gx + (b.rx - b.gx) * pct;
                    const y = b.gy + (b.ry - b.gy) * pct;
                    const rot = b.r * pct;

                    return (
                        <div 
                            key={b.id}
                            className="absolute w-4 h-4 bg-slate-800 rounded-sm transition-all duration-75 ease-linear"
                            style={{
                                left: `calc(${x}% + 10px)`, // + offset to center roughly
                                top: `calc(${y}% + 10px)`,
                                transform: `rotate(${rot}deg)`
                            }}
                        ></div>
                    )
                })}
            </div>

            <div className="max-w-xs mx-auto px-4">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    <span>Ordre</span>
                    <span>Chaos</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={entropy} 
                    onChange={(e) => setEntropy(Number(e.target.value))}
                    className="w-full h-2 bg-gradient-to-r from-skysoft-300 to-salmon-300 rounded-full appearance-none cursor-pointer"
                />
            </div>
        </div>
    )
}
