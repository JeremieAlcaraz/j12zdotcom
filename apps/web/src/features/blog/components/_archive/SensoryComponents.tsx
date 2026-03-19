import React, { useState, useEffect } from 'react';
import { 
  Music, Wind, Droplets, Zap, Move, 
  Circle, Square, Triangle, Hexagon 
} from 'lucide-react';

// 1. Color Piano (Visual Sound)
export const ColorPiano: React.FC = () => {
    const keys = [
        { color: "bg-salmon-300", height: "h-24", note: "Do", wave: "bg-salmon-200" },
        { color: "bg-skysoft-300", height: "h-32", note: "Ré", wave: "bg-skysoft-200" },
        { color: "bg-cream-300", height: "h-20", note: "Mi", wave: "bg-cream-200" },
        { color: "bg-yellow-300", height: "h-28", note: "Fa", wave: "bg-yellow-200" },
        { color: "bg-purple-300", height: "h-36", note: "Sol", wave: "bg-purple-200" },
    ];

    return (
        <div className="my-12 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center">
            <h4 className="font-serif font-bold text-slate-700 mb-8 flex items-center justify-center gap-2">
                <Music size={18} className="text-salmon-400"/> Piano Synesthésique
            </h4>
            <div className="flex justify-center items-end gap-2 h-48">
                {keys.map((k, i) => (
                    <div key={i} className="relative group w-12 cursor-pointer">
                        {/* The Wave (Hidden until hover) */}
                        <div className={`absolute bottom-full left-0 w-full rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700 group-hover:-translate-y-4 group-hover:scale-150 ${k.wave}`} style={{height: '20px'}}></div>
                        <div className={`absolute bottom-full left-0 w-full rounded-full opacity-0 group-hover:opacity-50 transition-all duration-500 delay-75 group-hover:-translate-y-8 group-hover:scale-125 ${k.wave}`} style={{height: '15px'}}></div>
                        
                        {/* The Key */}
                        <div className={`w-full rounded-t-xl transition-all duration-200 group-hover:scale-y-90 origin-bottom ${k.color} ${k.height}`}></div>
                        
                        <span className="text-[10px] text-slate-400 font-bold mt-2 block opacity-0 group-hover:opacity-100 transition-opacity">{k.note}</span>
                    </div>
                ))}
            </div>
            <p className="text-xs text-slate-400 mt-4">Survolez pour "entendre" les couleurs.</p>
        </div>
    )
}

// 2. Texture Feeler (Touch)
export const TextureFeeler: React.FC = () => {
    const [texture, setTexture] = useState<'glass' | 'paper' | 'noise'>('paper');

    return (
        <div className="my-12 flex flex-col items-center">
            <div className="flex gap-4 mb-8 bg-slate-100 p-1 rounded-full">
                <button onClick={() => setTexture('paper')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${texture === 'paper' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>Papier</button>
                <button onClick={() => setTexture('glass')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${texture === 'glass' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>Verre</button>
                <button onClick={() => setTexture('noise')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${texture === 'noise' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>Grain</button>
            </div>

            <div className="relative w-64 h-64 rounded-3xl flex items-center justify-center shadow-xl transition-all duration-500 overflow-hidden group">
                {/* Base */}
                <div className="absolute inset-0 bg-cream-50"></div>
                
                {/* Texture Layer */}
                {texture === 'paper' && (
                    <div className="absolute inset-0 opacity-50" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.1'/%3E%3C/svg%3E")`}}></div>
                )}
                {texture === 'noise' && (
                    <div className="absolute inset-0 opacity-80 mix-blend-multiply" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`}}></div>
                )}
                {texture === 'glass' && (
                    <>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent backdrop-blur-md"></div>
                        <div className="absolute top-0 left-0 w-full h-full bg-white/20 border-t border-l border-white/50 rounded-3xl"></div>
                    </>
                )}

                {/* Content */}
                <div className="relative z-10 text-center pointer-events-none select-none">
                    <h4 className={`font-serif text-3xl font-bold ${texture === 'noise' ? 'text-slate-900' : 'text-slate-700'}`}>Toucher</h4>
                    <p className="text-xs uppercase tracking-widest mt-2 opacity-60">Sensation {texture}</p>
                </div>
            </div>
        </div>
    )
}

// 3. Aroma Diffuser (Smell)
export const AromaDiffuser: React.FC = () => {
    const [scent, setScent] = useState<'lavender' | 'citrus' | 'coffee'>('lavender');
    
    const config = {
        lavender: { color: 'bg-purple-300', text: 'Lavande (Calme)', particles: 'bg-purple-200' },
        citrus: { color: 'bg-orange-300', text: 'Agrumes (Énergie)', particles: 'bg-orange-200' },
        coffee: { color: 'bg-amber-800', text: 'Café (Focus)', particles: 'bg-amber-200' },
    };

    return (
        <div className="my-12 bg-white rounded-3xl p-8 border border-slate-100 relative overflow-hidden h-80">
            <div className="absolute top-4 right-4 z-20 flex gap-2">
                {Object.keys(config).map((key) => (
                    <button 
                        key={key}
                        onClick={() => setScent(key as any)}
                        className={`w-6 h-6 rounded-full border-2 border-white shadow-sm transition-transform hover:scale-110 ${key === 'lavender' ? 'bg-purple-400' : key === 'citrus' ? 'bg-orange-400' : 'bg-amber-800'}`}
                    ></button>
                ))}
            </div>

            <div className="flex flex-col items-center justify-end h-full relative z-10">
                {/* Particles */}
                <div className="absolute inset-0 pointer-events-none">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div 
                            key={i}
                            className={`absolute w-4 h-4 rounded-full blur-md opacity-60 animate-[float_4s_ease-in-out_infinite] ${config[scent].particles}`}
                            style={{
                                bottom: '20%',
                                left: `${40 + Math.random() * 20}%`,
                                animationDelay: `${i * 0.5}s`,
                                transform: `scale(${0.5 + Math.random()})`
                            }}
                        ></div>
                    ))}
                </div>

                {/* Diffuser Body */}
                <div className="w-32 h-24 bg-white border border-slate-100 rounded-t-full shadow-lg relative flex items-center justify-center">
                    <Wind className={`text-white/50 animate-pulse`} size={32} />
                    <div className={`absolute bottom-0 w-full h-2 ${config[scent].color} opacity-50`}></div>
                </div>
                <div className="mt-4 font-serif text-slate-600 font-bold">{config[scent].text}</div>
            </div>
        </div>
    )
}

// 4. Taste Shaper (Bouba/Kiki Effect)
export const TasteShaper: React.FC = () => {
    const [val, setVal] = useState(50);
    
    // 0 = Acid/Sharp (Kiki), 100 = Sweet/Round (Bouba)
    const sweetness = val / 100;
    const colorR = Math.round(150 + (105 * sweetness)); // Greenish to Pinkish
    const colorG = Math.round(200 - (100 * sweetness));
    const colorB = Math.round(100 + (100 * sweetness));
    
    const color = `rgb(${colorR}, ${colorG}, ${colorB})`;
    
    // Border Radius: 0% is sharp star, 50% is circle
    // Visual trick: clip-path might be better but border-radius is "softer" code
    // Let's use border-radius morphing
    
    return (
        <div className="bg-slate-50 rounded-3xl p-8 my-10 border border-slate-200 text-center">
            <h4 className="font-bold text-slate-700 mb-8">Goûter la Forme (Effet Bouba/Kiki)</h4>
            
            <div className="h-40 flex items-center justify-center mb-8">
                <div 
                    className="w-32 h-32 transition-all duration-300 shadow-lg flex items-center justify-center text-white font-bold text-xs"
                    style={{
                        backgroundColor: color,
                        borderRadius: `${sweetness * 50}%`,
                        transform: `rotate(${sweetness * 360}deg) scale(${0.8 + sweetness * 0.4})`
                    }}
                >
                    {val < 20 ? "KIKI" : val > 80 ? "BOUBA" : ""}
                </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest px-4">
                <span>Acide</span>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={val} 
                    onChange={(e) => setVal(Number(e.target.value))}
                    className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-600"
                />
                <span>Sucré</span>
            </div>
        </div>
    )
}

// 5. Haptic Lab (Physics)
export const HapticLab: React.FC = () => {
    const [activeBtn, setActiveBtn] = useState<string | null>(null);

    const trigger = (type: string) => {
        setActiveBtn(type);
        setTimeout(() => setActiveBtn(null), 500);
    };

    return (
        <div className="my-12">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <Zap size={18} className="text-yellow-400"/> Laboratoire Haptique
            </h4>
            <div className="flex justify-center gap-6">
                {/* Soft / Marshmallow */}
                <button 
                    onClick={() => trigger('soft')}
                    className={`w-20 h-20 bg-salmon-100 text-salmon-500 rounded-2xl font-bold text-xs transition-transform duration-700 ease-[cubic-bezier(0.68,-0.55,0.27,1.55)] ${activeBtn === 'soft' ? 'scale-90 rotate-3 rounded-[2rem]' : 'hover:scale-105'}`}
                >
                    Mou
                </button>

                {/* Hard / Stone */}
                <button 
                    onClick={() => trigger('hard')}
                    className={`w-20 h-20 bg-slate-200 text-slate-600 rounded-lg font-bold text-xs transition-transform duration-75 ease-linear border-b-4 border-slate-300 active:border-b-0 active:translate-y-1 ${activeBtn === 'hard' ? 'bg-slate-300' : ''}`}
                >
                    Dur
                </button>

                {/* Bouncy / Spring */}
                <button 
                    onClick={() => trigger('bounce')}
                    className={`w-20 h-20 bg-skysoft-100 text-skysoft-600 rounded-full font-bold text-xs transition-transform ${activeBtn === 'bounce' ? 'animate-bounce' : 'hover:-translate-y-2'}`}
                >
                    Boing
                </button>
            </div>
            <p className="text-center text-xs text-slate-400 mt-6 max-w-xs mx-auto">
                Le feedback visuel remplace le toucher sur un écran. Choisir la bonne "physique" change l'émotion du clic.
            </p>
        </div>
    )
}
