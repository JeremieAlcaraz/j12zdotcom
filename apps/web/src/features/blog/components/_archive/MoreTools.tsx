import React, { useState, useEffect, useRef } from 'react';
import { 
  Trash2, Play, Pause, Battery, BatteryCharging, 
  AlertTriangle, Check, Instagram, Heart, X,
  Scissors, VolumeX, Volume2
} from 'lucide-react';

// 1. Worry Shredder (Mental Release)
export const WorryShredder: React.FC = () => {
    const [worry, setWorry] = useState("");
    const [shredding, setShredding] = useState(false);
    const [shredded, setShredded] = useState(false);

    const shred = () => {
        if (!worry) return;
        setShredding(true);
        setTimeout(() => {
            setShredding(false);
            setShredded(true);
            setWorry("");
        }, 2000);
        setTimeout(() => setShredded(false), 4000); // Reset
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Scissors size={18} className="text-slate-400"/> Destructeur de Soucis
            </h4>
            
            <div className="relative w-full max-w-sm">
                {/* Shredder Body Top */}
                <div className="h-4 bg-slate-800 rounded-t-lg z-20 relative border-b border-slate-700"></div>
                
                {/* Paper Area */}
                <div className="relative overflow-hidden h-40 bg-slate-100 border-x border-slate-200 z-10 flex justify-center">
                    {!shredded && (
                        <div 
                            className={`w-3/4 bg-white shadow-sm p-4 text-xs font-serif text-slate-600 border border-slate-200 absolute top-0 transition-transform duration-[2000ms] ease-linear ${shredding ? 'translate-y-[150%]' : 'translate-y-4'}`}
                        >
                            {shredding ? (
                                <div className="flex h-full w-full gap-[2px]">
                                    {/* Strips effect */}
                                    {Array.from({length: 15}).map((_, i) => (
                                        <div 
                                            key={i} 
                                            className="flex-1 bg-white border-x border-slate-100 flex items-center overflow-hidden"
                                            style={{ 
                                                transform: `translateY(${Math.random() * 10}px) rotate(${Math.random() * 5 - 2.5}deg)`,
                                                transition: 'transform 0.1s' 
                                            }}
                                        >
                                            {/* Strip content simulation */}
                                            <div className="w-[200px] h-full bg-slate-100/10"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                worry || "Écrivez ici ce qui vous pèse..."
                            )}
                        </div>
                    )}
                </div>

                {/* Shredder Body Bottom */}
                <div className="h-24 bg-slate-800 rounded-b-lg z-30 relative shadow-xl flex items-center justify-center">
                    <div className="w-16 h-2 bg-slate-700 rounded-full"></div>
                </div>
            </div>

            <div className="mt-8 w-full max-w-sm flex gap-2">
                <input 
                    type="text" 
                    value={worry}
                    onChange={(e) => setWorry(e.target.value)}
                    placeholder="Une pensée négative..."
                    disabled={shredding}
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-slate-400 bg-white"
                />
                <button 
                    onClick={shred}
                    disabled={!worry || shredding}
                    className="bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 disabled:opacity-50 transition-colors"
                >
                    <Trash2 size={20}/>
                </button>
            </div>
            {shredded && <p className="mt-4 text-xs text-skysoft-500 animate-fade-in">C'est parti. Respirez.</p>}
        </div>
    )
}

// 2. Pareto Progress Bar (Good Enough vs Perfection)
export const ParetoProgressBar: React.FC = () => {
    const [progress, setProgress] = useState(0);
    
    const handleClick = () => {
        setProgress(p => Math.min(p + 5, 100));
    };

    const getZone = () => {
        if (progress < 80) return { label: "En cours", color: "bg-skysoft-400" };
        if (progress < 95) return { label: "Good Enough (Stop !)", color: "bg-green-400" };
        return { label: "Perfectionnisme Toxique", color: "bg-red-400" };
    };

    const zone = getZone();

    return (
        <div className="my-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
            <h4 className="font-serif font-bold text-slate-700 mb-2">La Jauge Pareto</h4>
            <p className="text-xs text-slate-400 mb-8">L'objectif n'est pas 100%. C'est 80%.</p>

            <div className="relative h-12 w-full bg-slate-100 rounded-full overflow-hidden mb-6 cursor-pointer" onClick={handleClick}>
                {/* Zones markers */}
                <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-white z-10 opacity-50 border-l border-dashed border-slate-400"></div>
                <div className="absolute top-0 bottom-0 left-[95%] w-0.5 bg-white z-10 opacity-50 border-l border-dashed border-slate-400"></div>
                
                <div 
                    className={`h-full transition-all duration-300 ease-out ${zone.color}`}
                    style={{ width: `${progress}%` }}
                ></div>
                
                {/* Labels on bar */}
                <span className="absolute left-[82%] top-1/2 -translate-y-1/2 text-[8px] font-bold text-slate-500 uppercase rotate-90 md:rotate-0">Or</span>
                <span className="absolute left-[96%] top-1/2 -translate-y-1/2 text-[8px] font-bold text-red-500 uppercase rotate-90 md:rotate-0">Danger</span>
            </div>

            <p className={`font-bold text-sm mb-6 ${progress >= 95 ? 'text-red-500 animate-pulse' : progress >= 80 ? 'text-green-600' : 'text-slate-500'}`}>
                {zone.label} ({progress}%)
            </p>

            <div className="flex gap-4 justify-center">
                <button onClick={handleClick} className="px-6 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 transition-colors">
                    Travailler (+5%)
                </button>
                <button onClick={() => setProgress(0)} className="px-6 py-2 bg-white border border-slate-200 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors">
                    Reset
                </button>
            </div>
        </div>
    )
}

// 3. Reality Check Grid (Social Media vs Reality)
export const RealityCheckGrid: React.FC = () => {
    const [flipped, setFlipped] = useState<number | null>(null);

    const cards = [
        { id: 1, front: "Couple Parfait #Goals", back: "Dispute dans la voiture 5min avant", img: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=300&q=80" },
        { id: 2, front: "Entrepreneur à Succès", back: "Doute de soi & Impayés", img: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=300&q=80" },
        { id: 3, front: "Morning Routine Zen", back: "Réveil raté & Café renversé", img: "https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&w=300&q=80" }
    ];

    return (
        <div className="my-12">
            <h4 className="font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <Instagram size={18} className="text-salmon-400"/> Flipboard de Réalité
            </h4>
            
            <div className="flex flex-col md:flex-row gap-4 justify-center">
                {cards.map((card) => (
                    <div 
                        key={card.id}
                        onClick={() => setFlipped(flipped === card.id ? null : card.id)}
                        className="group perspective-1000 w-full md:w-48 h-64 cursor-pointer"
                    >
                        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flipped === card.id ? 'rotate-y-180' : ''}`}>
                            {/* Front */}
                            <div className="absolute inset-0 backface-hidden bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 group-hover:shadow-lg transition-shadow">
                                <img src={card.img} className="w-full h-4/5 object-cover" />
                                <div className="h-1/5 flex items-center justify-center bg-white">
                                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1"><Heart size={10} className="fill-red-400 text-red-400"/> {card.front}</span>
                                </div>
                                <div className="absolute top-2 right-2 bg-white/80 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-slate-500">Instagram</div>
                            </div>

                            {/* Back */}
                            <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-inner border border-slate-700">
                                <span className="text-2xl mb-4">🌪️</span>
                                <p className="text-white font-bold text-sm mb-2">La Réalité</p>
                                <p className="text-slate-400 text-xs italic">"{card.back}"</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-center mt-6 text-xs text-slate-400">Ne comparez pas vos coulisses à la scène des autres.</p>
        </div>
    )
}

// 4. Silence Player (Digital Detox)
export const SilencePlayer: React.FC = () => {
    const [playing, setPlaying] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60); // 60 seconds of silence

    useEffect(() => {
        let interval: any;
        if (playing && timeLeft > 0) {
            interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
        } else if (timeLeft === 0) {
            setPlaying(false);
        }
        return () => clearInterval(interval);
    }, [playing, timeLeft]);

    return (
        <div className="bg-cream-50 rounded-3xl p-8 my-10 border border-cream-200 text-center relative overflow-hidden">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center justify-center gap-2">
                <VolumeX size={18} className="text-slate-400"/> Lecteur de Silence
            </h4>

            {/* Visualizer */}
            <div className="h-24 flex items-center justify-center gap-1 mb-8">
                {Array.from({length: 20}).map((_, i) => (
                    <div 
                        key={i}
                        className={`w-1.5 bg-slate-300 rounded-full transition-all duration-1000 ${playing ? 'animate-[wave_2s_ease-in-out_infinite]' : 'h-1'}`}
                        style={{ 
                            height: playing ? undefined : '4px',
                            animationDelay: `${i * 0.1}s` 
                        }}
                    ></div>
                ))}
            </div>

            <div className="text-4xl font-mono text-slate-400 font-light mb-8">
                00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
            </div>

            <button 
                onClick={() => setPlaying(!playing)}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${playing ? 'bg-white text-slate-800' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
            >
                {playing ? <Pause size={24} fill="currentColor"/> : <Play size={24} fill="currentColor" className="ml-1"/>}
            </button>
            
            <p className="mt-6 text-xs text-slate-400 uppercase tracking-widest">
                {playing ? "Écoutez le calme..." : "60 secondes de déconnexion"}
            </p>
        </div>
    )
}

// 5. Social Battery (Liquid Gauge)
export const SocialBattery: React.FC = () => {
    const [level, setLevel] = useState(50);

    const getStatus = () => {
        if (level < 20) return { msg: "Mode Ermite activé. Pas d'appels.", color: "bg-red-400" };
        if (level < 50) return { msg: "Peu d'énergie. SMS seulement.", color: "bg-yellow-400" };
        if (level < 80) return { msg: "Disponible pour les proches.", color: "bg-skysoft-400" };
        return { msg: "Prêt à conquérir le monde !", color: "bg-green-400" };
    };

    const status = getStatus();

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-8 flex items-center gap-2">
                <Battery size={18}/> Batterie Sociale
            </h4>

            <div className="flex gap-8 items-center">
                {/* The Battery Visual */}
                <div className="w-24 h-40 border-4 border-slate-300 rounded-2xl p-1 relative">
                    {/* Cap */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-2 bg-slate-300 rounded-t-md"></div>
                    
                    <div className="w-full h-full bg-slate-50 rounded-xl relative overflow-hidden">
                        <div 
                            className={`absolute bottom-0 w-full transition-all duration-500 ease-in-out ${status.color} opacity-80`}
                            style={{ height: `${level}%` }}
                        >
                            {/* Liquid bubbles effect */}
                            <div className="w-full h-2 bg-white/30 absolute top-0 animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-4 h-40 justify-between py-2">
                    <button onClick={() => setLevel(Math.min(100, level + 10))} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-green-100 text-slate-600 font-bold">+</button>
                    <div className="w-1 h-full bg-slate-100 rounded-full mx-auto relative">
                        <div 
                            className="absolute bottom-0 w-full bg-slate-300 rounded-full transition-all duration-300"
                            style={{ height: `${level}%` }}
                        ></div>
                    </div>
                    <button onClick={() => setLevel(Math.max(0, level - 10))} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-red-100 text-slate-600 font-bold">-</button>
                </div>
            </div>

            <div className="mt-8 bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center animate-fade-in max-w-xs">
                <p className="text-sm font-bold text-slate-700">{status.msg}</p>
                <p className="text-[10px] text-slate-400 mt-1">Niveau : {level}%</p>
            </div>
        </div>
    )
}