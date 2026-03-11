import React, { useState, useEffect } from 'react';
import { Wind, Sparkles, Droplets, Feather, LayoutGrid } from 'lucide-react';

// 1. Wabi Sabi Button
export const WabiSabiButton: React.FC = () => {
    const [borderRadius, setBorderRadius] = useState("50% 50% 50% 50% / 50% 50% 50% 50%");

    const randomizeShape = () => {
        const r = () => Math.floor(Math.random() * 40) + 30; // 30-70%
        setBorderRadius(`${r()}% ${r()}% ${r()}% ${r()}% / ${r()}% ${r()}% ${r()}% ${r()}%`);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Wind size={18} className="text-amber-600"/> Bouton Organique
            </h4>
            <button 
                onMouseEnter={randomizeShape}
                className="px-8 py-4 bg-amber-100 text-amber-800 font-serif text-lg transition-all duration-700 ease-in-out hover:bg-amber-200 outline-none"
                style={{ borderRadius }}
            >
                Je suis unique
            </button>
            <p className="text-xs text-slate-400 mt-4 text-center">Chaque survol génère une forme imparfaite et unique.</p>
        </div>
    );
};

// 2. Kintsugi Card
export const DigitalKintsugi: React.FC = () => {
    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Sparkles size={18} className="text-yellow-500"/> Kintsugi Numérique
            </h4>
            <div className="relative w-full max-w-md h-64 group cursor-pointer">
                {/* Base content */}
                <div className="absolute inset-0 bg-slate-800 rounded-2xl p-6 flex flex-col justify-center items-center text-center transition-transform duration-700 group-hover:scale-[0.98]">
                    <h5 className="text-yellow-500 font-serif text-xl mb-2">La beauté dans la faille</h5>
                    <p className="text-slate-300 text-sm">Ce qui a été brisé peut devenir encore plus précieux une fois réparé.</p>
                </div>
                {/* Cracks overlay */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <svg className="w-full h-full opacity-80 group-hover:opacity-100 transition-opacity duration-700" viewBox="0 0 400 250" preserveAspectRatio="none">
                        <path d="M 100 0 L 120 80 L 80 150 L 150 250" fill="none" stroke="#EAB308" strokeWidth="2" className="drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" strokeDasharray="500" strokeDashoffset="500">
                            <animate attributeName="stroke-dashoffset" values="500;0" dur="3s" fill="freeze" begin="mouseover" />
                        </path>
                        <path d="M 400 50 L 280 70 L 250 180 L 300 250" fill="none" stroke="#EAB308" strokeWidth="1.5" className="drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" strokeDasharray="500" strokeDashoffset="500">
                            <animate attributeName="stroke-dashoffset" values="500;0" dur="2.5s" fill="freeze" begin="mouseover" />
                        </path>
                        <path d="M 120 80 L 280 70" fill="none" stroke="#EAB308" strokeWidth="1" className="drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" strokeDasharray="500" strokeDashoffset="500">
                            <animate attributeName="stroke-dashoffset" values="500;0" dur="2s" fill="freeze" begin="mouseover" />
                        </path>
                    </svg>
                </div>
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center">Survolez pour révéler les jointures dorées.</p>
        </div>
    );
};

// 3. Watercolor Trail
export const WatercolorTrail: React.FC = () => {
    const [drops, setDrops] = useState<{id: number, x: number, y: number, color: string, size: number}[]>([]);
    const colors = ['bg-sky-300', 'bg-indigo-300', 'bg-purple-300', 'bg-fuchsia-300', 'bg-rose-300'];

    const handleMouseMove = (e: React.MouseEvent) => {
        if (Math.random() > 0.15) return; // Limit frequency
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const id = Date.now() + Math.random();
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.floor(Math.random() * 40) + 20;

        setDrops(prev => [...prev, {id, x, y, color, size}]);

        setTimeout(() => {
            setDrops(prev => prev.filter(d => d.id !== id));
        }, 3000);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Droplets size={18} className="text-sky-400"/> Traînée d'Aquarelle
            </h4>
            <div 
                className="w-full max-w-md h-64 bg-slate-50 rounded-3xl border border-slate-100 relative overflow-hidden cursor-crosshair"
                onMouseMove={handleMouseMove}
            >
                <div className="absolute inset-0 flex items-center justify-center text-slate-300 font-serif text-xl pointer-events-none">
                    Passez votre souris ici
                </div>
                {drops.map(drop => (
                    <div 
                        key={drop.id}
                        className={`absolute rounded-full ${drop.color} mix-blend-multiply opacity-60 animate-[fade-out_3s_ease-out_forwards] pointer-events-none`}
                        style={{
                            left: drop.x,
                            top: drop.y,
                            width: drop.size,
                            height: drop.size,
                            transform: 'translate(-50%, -50%)',
                            filter: 'blur(8px)'
                        }}
                    />
                ))}
            </div>
            <style>{`
                @keyframes fade-out {
                    0% { opacity: 0.6; transform: translate(-50%, -50%) scale(0.5); }
                    20% { opacity: 0.4; transform: translate(-50%, -50%) scale(1.5); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(2.5); }
                }
            `}</style>
        </div>
    );
};

// 4. Drifting Thoughts
export const DriftingThoughts: React.FC = () => {
    const [words, setWords] = useState<{id: number, text: string, x: number, y: number, delay: number}[]>([]);
    const [input, setInput] = useState("");

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (!input.trim()) return;
            
            const id = Date.now();
            const x = Math.random() * 80 + 10; // 10% to 90%
            const y = Math.random() * 80 + 10;
            const delay = Math.random() * 1;
            
            setWords(prev => [...prev, {id, text: input.trim(), x, y, delay}]);
            setInput("");

            setTimeout(() => {
                setWords(prev => prev.filter(w => w.id !== id));
            }, 8000); // Dissipate after 8s
        }
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Feather size={18} className="text-slate-400"/> Pensées Flottantes
            </h4>
            <div className="w-full max-w-md bg-sky-50/50 p-6 rounded-3xl border border-sky-100 flex flex-col h-80 relative overflow-hidden">
                <input 
                    type="text" 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tapez un mot et appuyez sur Espace..."
                    className="w-full bg-white/80 backdrop-blur-sm px-4 py-3 rounded-xl text-sm border border-sky-100 focus:outline-none focus:border-sky-300 text-slate-600 z-10 shadow-sm"
                />
                
                <div className="absolute inset-0 pointer-events-none pt-16">
                    {words.map(word => (
                        <div 
                            key={word.id}
                            className="absolute text-slate-500 font-serif text-lg animate-[drift_8s_ease-in-out_forwards]"
                            style={{
                                left: `${word.x}%`,
                                top: `${word.y}%`,
                                animationDelay: `${word.delay}s`
                            }}
                        >
                            {word.text}
                        </div>
                    ))}
                </div>
            </div>
            <style>{`
                @keyframes drift {
                    0% { opacity: 0; transform: translateY(20px) rotate(-5deg); filter: blur(2px); }
                    10% { opacity: 1; transform: translateY(0px) rotate(0deg); filter: blur(0px); }
                    80% { opacity: 0.8; transform: translateY(-40px) rotate(5deg); filter: blur(1px); }
                    100% { opacity: 0; transform: translateY(-80px) rotate(10deg); filter: blur(4px); }
                }
            `}</style>
        </div>
    );
};

// 5. Imperfect Grid
export const ImperfectGrid: React.FC = () => {
    const images = [
        "https://images.unsplash.com/photo-1516961642265-531546e84af2?auto=format&fit=crop&w=400&q=80",
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80",
        "https://images.unsplash.com/photo-1445905595283-21f8ae8a33d2?auto=format&fit=crop&w=400&q=80",
        "https://images.unsplash.com/photo-1470071131384-001b85755536?auto=format&fit=crop&w=400&q=80"
    ];

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <LayoutGrid size={18} className="text-salmon-400"/> Grille Imparfaite
            </h4>
            <div className="w-full max-w-md grid grid-cols-2 gap-6 p-8 bg-stone-50 rounded-3xl border border-stone-200">
                {images.map((img, i) => {
                    const borderRadius = `${30 + Math.random() * 40}% ${30 + Math.random() * 40}% ${30 + Math.random() * 40}% ${30 + Math.random() * 40}%`;
                    
                    return (
                        <div 
                            key={i} 
                            className={`relative aspect-square transition-transform duration-500 hover:scale-105 hover:rotate-0 hover:z-10 ${i % 2 !== 0 ? 'translate-y-4' : ''}`}
                            style={{ transform: `rotate(${i % 2 === 0 ? 3 : -3}deg)` }}
                        >
                            <img 
                                src={img} 
                                alt={`Nature ${i}`} 
                                className="w-full h-full object-cover shadow-md transition-all duration-700 hover:rounded-xl"
                                style={{ borderRadius }}
                            />
                        </div>
                    );
                })}
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center">L'asymétrie et les formes organiques créent une sensation de fait-main.</p>
        </div>
    );
};
