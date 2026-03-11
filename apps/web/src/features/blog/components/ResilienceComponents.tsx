import React, { useState, useEffect, useRef } from 'react';
import { 
  RefreshCcw, AlertTriangle, CheckCircle2, 
  Sprout, Droplets, Heart, ShieldAlert,
  ArrowRight, GitCommit, Anchor
} from 'lucide-react';

// 1. Kintsugi Card (Repair with Gold)
export const KintsugiCard: React.FC = () => {
    const [repaired, setRepaired] = useState(false);

    return (
        <div className="flex flex-col items-center my-12">
            <h4 className="font-serif font-bold text-slate-700 mb-6">L'Art du Kintsugi Numérique</h4>
            <div 
                onClick={() => setRepaired(true)}
                className="relative w-64 h-64 bg-white rounded-3xl shadow-xl cursor-pointer group overflow-hidden border border-slate-50"
            >
                {/* Content */}
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                    <div>
                        <div className="text-4xl mb-2">🏺</div>
                        <p className="text-sm text-slate-500 font-serif">"Il y a une faille en toute chose. C'est par là qu'entre la lumière."</p>
                    </div>
                </div>

                {/* The Crack SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                    <path 
                        d="M0,30 Q30,40 40,20 T60,50 T40,80 T80,70 T100,90" 
                        fill="none" 
                        stroke={repaired ? "#FCD34D" : "#E2E8F0"} // Slate-200 to Gold
                        strokeWidth={repaired ? "3" : "1"}
                        className={`transition-all duration-1000 ease-out ${repaired ? 'drop-shadow-[0_0_8px_rgba(252,211,77,0.8)]' : ''}`}
                    />
                </svg>

                {/* Cover hint */}
                {!repaired && (
                    <div className="absolute inset-0 bg-slate-900/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-white px-4 py-2 rounded-full text-xs font-bold text-slate-600 shadow-sm">Cliquer pour réparer</span>
                    </div>
                )}
            </div>
            <p className="mt-4 text-xs text-slate-400 italic">
                {repaired ? "Sublimé par l'épreuve." : "Une erreur est apparue..."}
            </p>
        </div>
    )
}

// 2. Bamboo Growth Chart (Patience)
export const BambooGrowthChart: React.FC = () => {
    const [clicks, setClicks] = useState(0);
    const maxClicks = 5; // Needs 5 waters to grow

    const progress = Math.min((clicks / maxClicks) * 100, 100);
    const isGrown = clicks >= maxClicks;

    return (
        <div className="bg-cream-50 rounded-3xl p-8 my-10 border border-cream-200 relative overflow-hidden">
            <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Sprout className="text-green-600" size={18}/> Le Mythe du Succès Immédiat
            </h4>
            <p className="text-xs text-slate-500 mb-8">Arrosez le bambou. Rien ne semble se passer... au début.</p>

            <div className="flex items-end justify-center h-48 gap-8 relative z-10 border-b-4 border-amber-900/20 pb-0">
                {/* Year 1-4 (Roots) */}
                <div className="flex flex-col items-center justify-end h-full w-12 group">
                    <div className="w-full bg-slate-200 rounded-t-lg transition-all duration-500" style={{ height: clicks > 0 ? '10%' : '5%' }}></div>
                    <span className="text-[10px] text-slate-400 mt-2 font-bold">An 1</span>
                    {clicks > 0 && <div className="absolute bottom-[-40px] w-1 h-8 bg-amber-700/30 rounded-full blur-[1px]"></div>}
                </div>
                <div className="flex flex-col items-center justify-end h-full w-12">
                    <div className="w-full bg-slate-200 rounded-t-lg transition-all duration-500" style={{ height: clicks > 2 ? '12%' : '5%' }}></div>
                    <span className="text-[10px] text-slate-400 mt-2 font-bold">An 2</span>
                </div>
                <div className="flex flex-col items-center justify-end h-full w-12">
                    <div className="w-full bg-slate-200 rounded-t-lg transition-all duration-500" style={{ height: clicks > 3 ? '15%' : '5%' }}></div>
                    <span className="text-[10px] text-slate-400 mt-2 font-bold">An 4</span>
                </div>

                {/* Year 5 (Explosion) */}
                <div className="flex flex-col items-center justify-end h-full w-12 relative">
                    <div 
                        className={`w-full bg-green-500 rounded-t-lg transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] relative`} 
                        style={{ height: isGrown ? '100%' : '15%' }}
                    >
                        {isGrown && (
                            <>
                                <div className="absolute -left-4 top-10 w-6 h-6 bg-green-500 rounded-tr-xl rounded-bl-xl"></div>
                                <div className="absolute -right-4 top-4 w-6 h-6 bg-green-500 rounded-tl-xl rounded-br-xl"></div>
                            </>
                        )}
                    </div>
                    <span className={`text-[10px] mt-2 font-bold transition-colors ${isGrown ? 'text-green-600' : 'text-slate-400'}`}>An 5</span>
                </div>
            </div>

            <div className="mt-8 text-center">
                <button 
                    onClick={() => setClicks(c => c + 1)}
                    disabled={isGrown}
                    className={`px-6 py-3 rounded-full font-bold flex items-center gap-2 mx-auto transition-all ${isGrown ? 'bg-green-100 text-green-700 cursor-default' : 'bg-skysoft-400 text-white hover:bg-skysoft-500 shadow-lg shadow-skysoft-200 active:scale-95'}`}
                >
                    {isGrown ? <span className="flex items-center gap-2"><CheckCircle2 size={16}/> Croissance activée</span> : <><Droplets size={18}/> Arroser ({clicks}/{maxClicks})</>}
                </button>
            </div>
        </div>
    )
}

// 3. Error Reframer (Translator)
export const ErrorReframer: React.FC = () => {
    const [input, setInput] = useState("404 Not Found");
    
    const harshMap: Record<string, string> = {
        "404 Not Found": "Nous avons perdu cette page, mais nous vous avons trouvé.",
        "500 Internal Server Error": "Nos serveurs méditent. Réessayez doucement.",
        "Payment Failed": "Le paiement a fait une pause. Vérifions ensemble.",
        "Access Denied": "Cette porte est fermée pour le moment. Explorons ailleurs.",
        "System Crash": "Le système prend un nouveau départ imprévu."
    };

    const getReframed = (text: string) => {
        return harshMap[text] || "Transformons cet obstacle en chemin.";
    };

    return (
        <div className="my-12">
            <div className="flex flex-col md:flex-row gap-4 items-center">
                {/* Harsh Input */}
                <div className="flex-1 w-full bg-red-50 border border-red-100 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 text-red-400">
                        <AlertTriangle size={18} />
                        <span className="text-xs font-bold uppercase tracking-wide">Message Technique</span>
                    </div>
                    <select 
                        value={input} 
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full bg-white border border-red-100 rounded-lg p-3 text-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-200"
                    >
                        {Object.keys(harshMap).map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                </div>

                <div className="text-slate-300">
                    <ArrowRight size={24} className="md:rotate-0 rotate-90"/>
                </div>

                {/* Soft Output */}
                <div className="flex-1 w-full bg-skysoft-50 border border-skysoft-100 rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-skysoft-200 rounded-full blur-2xl opacity-20 -mr-5 -mt-5"></div>
                    <div className="flex items-center gap-2 mb-4 text-skysoft-500">
                        <Heart size={18} />
                        <span className="text-xs font-bold uppercase tracking-wide">Message Humain</span>
                    </div>
                    <div className="h-12 flex items-center">
                        <p className="font-serif text-lg text-slate-700 italic animate-fade-in key={input}">
                            "{getReframed(input)}"
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 4. Elastic Mindset (Physics)
export const ElasticMindset: React.FC = () => {
    const [offset, setOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        // Limit the stretch
        const newOffset = Math.max(-100, Math.min(100, e.movementX + offset));
        setOffset(newOffset);
    };

    const handleRelease = () => {
        setIsDragging(false);
        setOffset(0); // Snap back
    };

    return (
        <div className="my-12 text-center" onMouseUp={handleRelease} onMouseLeave={handleRelease}>
            <h4 className="font-bold text-slate-700 mb-8">L'Esprit Élastique</h4>
            <div 
                ref={containerRef}
                className="relative h-32 bg-slate-50 rounded-full border border-slate-200 flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden"
                onMouseMove={handleMouseMove}
                onMouseDown={() => setIsDragging(true)}
            >
                {/* Center Marker */}
                <div className="absolute top-0 bottom-0 w-0.5 bg-slate-200 left-1/2 -translate-x-1/2"></div>

                {/* The Ball */}
                <div 
                    className="w-16 h-16 rounded-full bg-gradient-to-br from-salmon-300 to-salmon-500 shadow-xl flex items-center justify-center text-white font-bold text-xs relative z-10 select-none transition-transform"
                    style={{ 
                        transform: `translateX(${offset}px)`,
                        transition: isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)' // Bouncy return
                    }}
                >
                    <Anchor size={20} className={Math.abs(offset) > 50 ? 'animate-bounce' : ''}/>
                </div>

                {/* Connecting Spring/Line */}
                <div 
                    className="absolute h-2 bg-salmon-200/50 rounded-full top-1/2 -translate-y-1/2 left-1/2 origin-left transition-all"
                    style={{ 
                        width: `${Math.abs(offset)}px`,
                        transform: `translateY(-50%) rotate(${offset > 0 ? 0 : 180}deg)`,
                        transition: isDragging ? 'none' : 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    }}
                ></div>
            </div>
            <p className="mt-4 text-xs text-slate-400">Tirez le cercle. Voyez comme il revient toujours au centre.</p>
        </div>
    )
}

// 5. Perspective Shifter (Illusion)
export const PerspectiveShifter: React.FC = () => {
    const [angle, setAngle] = useState(0);
    const isAligned = angle > 85 && angle < 95;

    return (
        <div className="bg-slate-900 rounded-3xl p-8 my-10 text-white overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black"></div>
            
            <div className="relative z-10 flex flex-col items-center">
                <h4 className="font-serif font-bold mb-8">Changer de Perspective</h4>
                
                <div className="w-40 h-40 relative perspective-1000 mb-8">
                    <div 
                        className="w-full h-full transform-style-3d transition-transform duration-100 ease-linear"
                        style={{ transform: `rotateY(${angle}deg)` }}
                    >
                        {/* Chaos parts that form a heart when viewed from 90deg */}
                        {/* Part 1: Left lobe */}
                        <div className="absolute w-20 h-20 bg-salmon-500 rounded-full transform translate-z-10 translate-x-0 mix-blend-screen opacity-80"></div>
                        {/* Part 2: Right lobe */}
                        <div className="absolute w-20 h-20 bg-skysoft-500 rounded-full transform translate-z-[-20px] translate-x-10 mix-blend-screen opacity-80"></div>
                        {/* Part 3: Bottom Point */}
                        <div className="absolute w-20 h-20 bg-cream-100 rotate-45 transform translate-y-8 translate-x-5 translate-z-0 opacity-50"></div>
                    </div>
                    
                    {isAligned && (
                        <div className="absolute inset-0 flex items-center justify-center animate-ping">
                            <Heart size={48} className="text-white fill-white opacity-50" />
                        </div>
                    )}
                </div>

                <input 
                    type="range" 
                    min="0" 
                    max="180" 
                    value={angle} 
                    onChange={(e) => setAngle(Number(e.target.value))}
                    className="w-full max-w-xs h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-white"
                />
                <p className="mt-4 text-xs font-mono text-slate-400">
                    Angle : {angle}° {isAligned ? "(Alignement Parfait)" : "(Chaos Apparent)"}
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs text-center">
                    Parfois, ce qui semble être un désordre n'est qu'une question de point de vue.
                </p>
            </div>
        </div>
    )
}
