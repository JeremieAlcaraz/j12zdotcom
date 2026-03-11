import React, { useState, useEffect } from 'react';
import { 
  Leaf, Moon, Sun, Bell, Filter, Scale, 
  Trash, Star, CloudRain, Sprout, ArrowRight 
} from 'lucide-react';

// 1. Digital Composter (Ideas recycling)
export const DigitalComposter: React.FC = () => {
    const [input, setInput] = useState("");
    const [composting, setComposting] = useState(false);
    const [fertility, setFertility] = useState(0);

    const compost = () => {
        if (!input) return;
        setComposting(true);
        setTimeout(() => {
            setComposting(false);
            setFertility(f => Math.min(f + 1, 5)); // Max 5 levels of plants
            setInput("");
        }, 2000);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Leaf size={18} className="text-green-600"/> Composteur d'Idées
            </h4>
            
            <div className="relative w-64 h-64 bg-amber-900/10 rounded-3xl border-4 border-amber-900/20 overflow-hidden flex flex-col justify-end">
                {/* Soil Level */}
                <div 
                    className="w-full bg-gradient-to-t from-amber-800 to-amber-700 transition-all duration-1000 ease-out flex items-end justify-center relative"
                    style={{ height: `${20 + fertility * 15}%` }}
                >
                    {/* Plants growing based on fertility */}
                    {fertility > 0 && <Sprout size={24} className="text-green-400 absolute bottom-full left-4 animate-scale-in" />}
                    {fertility > 2 && <Sprout size={32} className="text-green-300 absolute bottom-full right-8 animate-scale-in delay-100" />}
                    {fertility > 4 && <div className="absolute bottom-full left-1/2 -translate-x-1/2 text-2xl animate-bounce">🌻</div>}
                    
                    <span className="text-[10px] text-amber-200/50 font-bold mb-2 uppercase tracking-widest">Terreau Fertile</span>
                </div>

                {/* Falling Text Animation */}
                {composting && (
                    <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-white p-2 rounded text-xs text-slate-500 shadow-sm animate-[fall_1.5s_ease-in_forwards] opacity-0">
                        {input}
                    </div>
                )}
            </div>

            <div className="mt-6 w-full max-w-sm flex gap-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Une idée abandonnée..."
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-400 bg-white"
                />
                <button 
                    onClick={compost}
                    disabled={!input || composting}
                    className="bg-amber-700 text-white px-4 py-2 rounded-lg hover:bg-amber-800 disabled:opacity-50 transition-colors text-xs font-bold"
                >
                    Composter
                </button>
            </div>
            <p className="mt-4 text-xs text-slate-400 text-center">Rien ne se perd. Vos idées abandonnées nourrissent votre créativité future.</p>
        </div>
    )
}

// 2. Sleep Cycle Calculator (Waves)
export const SleepWave: React.FC = () => {
    const [wakeTime, setWakeTime] = useState("07:00");
    const [cycles, setCycles] = useState<string[]>([]);

    useEffect(() => {
        const calculateSleepTimes = () => {
            const [hours, minutes] = wakeTime.split(':').map(Number);
            const wakeDate = new Date();
            wakeDate.setHours(hours, minutes, 0);

            // Calculate backwards 4, 5, and 6 cycles (90 mins each) + 15 min to fall asleep
            const results = [6, 5, 4].map(c => {
                const sleepDate = new Date(wakeDate.getTime() - (c * 90 * 60000) - (15 * 60000));
                return `${sleepDate.getHours().toString().padStart(2, '0')}:${sleepDate.getMinutes().toString().padStart(2, '0')}`;
            });
            setCycles(results);
        };
        calculateSleepTimes();
    }, [wakeTime]);

    return (
        <div className="bg-slate-900 text-cream-50 rounded-3xl p-8 my-10 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
                <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path d="M0,10 Q25,0 50,10 T100,10" fill="none" stroke="#E6F7FF" strokeWidth="0.5" />
                    <path d="M0,15 Q25,5 50,15 T100,15" fill="none" stroke="#E6F7FF" strokeWidth="0.5" opacity="0.5" />
                </svg>
            </div>

            <div className="relative z-10 text-center">
                <h4 className="font-serif font-bold mb-6 flex items-center justify-center gap-2">
                    <Moon size={18} className="text-skysoft-300"/> Ondes de Sommeil
                </h4>

                <div className="mb-8">
                    <label className="text-xs text-slate-400 uppercase tracking-widest block mb-2">Je veux me réveiller à</label>
                    <input 
                        type="time" 
                        value={wakeTime}
                        onChange={(e) => setWakeTime(e.target.value)}
                        className="bg-slate-800 text-white text-3xl font-mono p-2 rounded-xl border border-slate-700 focus:border-skysoft-400 outline-none text-center"
                    />
                </div>

                <div className="flex justify-center gap-4">
                    {cycles.map((time, i) => (
                        <div key={i} className={`flex flex-col items-center p-3 rounded-xl border transition-transform hover:scale-105 ${i === 1 ? 'bg-skysoft-900/50 border-skysoft-400 shadow-lg shadow-skysoft-900/50' : 'bg-slate-800 border-slate-700 opacity-70'}`}>
                            <span className="text-xl font-bold text-white">{time}</span>
                            <span className="text-[10px] text-skysoft-200 mt-1 uppercase">{6-i} Cycles</span>
                        </div>
                    ))}
                </div>
                <p className="mt-6 text-xs text-slate-500">Heures de coucher suggérées (incluant 15 min d'endormissement).</p>
            </div>
        </div>
    )
}

// 3. Notification Sieve (Filter)
export const NotificationSieve: React.FC = () => {
    const [shaking, setShaking] = useState(false);
    const [items, setItems] = useState([
        { id: 1, type: 'noise', text: "Promo -10%", color: "bg-red-100" },
        { id: 2, type: 'gold', text: "Message Maman", color: "bg-green-100" },
        { id: 3, type: 'noise', text: "Breaking News", color: "bg-slate-100" },
        { id: 4, type: 'gold', text: "Contrat Signé", color: "bg-green-100" },
        { id: 5, type: 'noise', text: "Like Instagram", color: "bg-red-100" },
    ]);

    const shake = () => {
        setShaking(true);
        setTimeout(() => {
            setItems(prev => prev.filter(i => i.type === 'gold')); // Remove noise
            setShaking(false);
        }, 1000);
    };

    const reset = () => {
        setItems([
            { id: 1, type: 'noise', text: "Promo -10%", color: "bg-red-100" },
            { id: 2, type: 'gold', text: "Message Maman", color: "bg-green-100" },
            { id: 3, type: 'noise', text: "Breaking News", color: "bg-slate-100" },
            { id: 4, type: 'gold', text: "Contrat Signé", color: "bg-green-100" },
            { id: 5, type: 'noise', text: "Like Instagram", color: "bg-red-100" },
        ]);
    }

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Filter size={18} className="text-slate-400"/> Le Tamis Numérique
            </h4>

            {/* The Sieve */}
            <div className={`relative w-64 bg-slate-800 rounded-3xl p-4 border-b-8 border-slate-900 transition-transform ${shaking ? 'animate-[shake_0.5s_ease-in-out_infinite]' : ''}`}>
                {/* Mesh */}
                <div className="absolute bottom-4 left-4 right-4 h-1 bg-white/20 z-0"></div>
                
                {/* Items */}
                <div className="flex flex-wrap gap-2 justify-center relative z-10 min-h-[100px] content-end">
                    {items.map(item => (
                        <div 
                            key={item.id} 
                            className={`px-3 py-1 rounded-full text-[10px] font-bold shadow-sm transition-all duration-500 ${item.color} ${item.type === 'noise' && shaking ? 'translate-y-20 opacity-0' : ''}`}
                        >
                            {item.text}
                        </div>
                    ))}
                    {items.length === 0 && <span className="text-white text-xs">Tout est vide...</span>}
                </div>
            </div>

            {/* Trash Bin below */}
            <div className="mt-8 text-center">
                <button 
                    onClick={shake}
                    disabled={items.length === 2 || shaking}
                    className="px-6 py-2 bg-salmon-400 text-white rounded-full font-bold text-xs hover:bg-salmon-500 transition-colors disabled:opacity-50"
                >
                    {shaking ? "Filtrage..." : "Secouer le tamis"}
                </button>
                {items.length === 2 && (
                    <button onClick={reset} className="block mx-auto mt-4 text-xs text-slate-400 underline">Recharger</button>
                )}
            </div>
        </div>
    )
}

// 4. Unfollow Scale (Value vs Noise)
export const UnfollowScale: React.FC = () => {
    const [value, setValue] = useState(50); // 0 (Noise) to 100 (Value)
    
    // Rotation: -20deg (Unfollow) to 20deg (Keep)
    const rotation = (value - 50) * 0.4;

    return (
        <div className="bg-cream-50 rounded-3xl p-8 my-10 border border-cream-200">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-10 flex items-center justify-center gap-2">
                <Scale size={18}/> Balance du Désabonnement
            </h4>

            <div className="relative h-40 flex justify-center items-end mb-8">
                {/* The Scale */}
                <div 
                    className="w-48 h-2 bg-slate-800 rounded-full relative transition-transform duration-300 ease-out"
                    style={{ transform: `rotate(${rotation}deg)` }}
                >
                    {/* Left Pan (Noise) */}
                    <div className="absolute left-0 bottom-[-40px] flex flex-col items-center origin-top transform" style={{ transform: `rotate(${-rotation}deg)` }}>
                        <div className="w-0.5 h-12 bg-slate-400"></div>
                        <div className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center shadow-md bg-white ${value < 40 ? 'border-red-400 text-red-500 scale-110' : 'border-slate-200 text-slate-400'}`}>
                            <Trash size={24} />
                        </div>
                    </div>

                    {/* Right Pan (Value) */}
                    <div className="absolute right-0 bottom-[-40px] flex flex-col items-center origin-top transform" style={{ transform: `rotate(${-rotation}deg)` }}>
                        <div className="w-0.5 h-12 bg-slate-400"></div>
                        <div className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center shadow-md bg-white ${value > 60 ? 'border-skysoft-400 text-skysoft-500 scale-110' : 'border-slate-200 text-slate-400'}`}>
                            <Star size={24} />
                        </div>
                    </div>
                </div>
                {/* Base */}
                <div className="absolute bottom-[-20px] w-4 h-16 bg-slate-300 rounded-t-lg"></div>
            </div>

            <div className="flex justify-between items-center px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                <span>Frustration</span>
                <span>Inspiration</span>
            </div>
            <input 
                type="range" 
                min="0" 
                max="100" 
                value={value} 
                onChange={(e) => setValue(Number(e.target.value))}
                className="w-full h-2 bg-gradient-to-r from-red-200 via-slate-200 to-skysoft-200 rounded-full appearance-none cursor-pointer"
            />
            
            <div className="text-center mt-6 h-6">
                {value < 40 ? <span className="text-red-500 font-bold animate-pulse">Unfollow immédiat !</span> : 
                 value > 60 ? <span className="text-skysoft-500 font-bold">À garder précieusement.</span> : 
                 <span className="text-slate-400 italic">Hésitation...</span>}
            </div>
        </div>
    )
}

// 5. Gratitude Constellation (Sky)
export const GratitudeSky: React.FC = () => {
    const [stars, setStars] = useState<{id: number, x: number, y: number, text: string}[]>([]);
    const [input, setInput] = useState("");

    const addStar = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input) return;
        const newStar = {
            id: Date.now(),
            x: Math.random() * 90 + 5, // 5% to 95%
            y: Math.random() * 80 + 10,
            text: input
        };
        setStars([...stars, newStar]);
        setInput("");
    };

    return (
        <div className="my-12">
            <div className="bg-[#0B1026] rounded-3xl p-6 relative overflow-hidden min-h-[300px] shadow-2xl">
                {/* Background Stars (Static) */}
                <div className="absolute inset-0 opacity-50" style={{backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '50px 50px'}}></div>
                
                {/* Title */}
                <div className="relative z-10 text-center mb-6">
                    <h4 className="font-serif text-white/80 font-bold">Ciel de Gratitude</h4>
                </div>

                {/* Interactive Stars */}
                {stars.map(star => (
                    <div 
                        key={star.id}
                        className="absolute group cursor-pointer"
                        style={{ left: `${star.x}%`, top: `${star.y}%` }}
                    >
                        <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white] animate-pulse"></div>
                        {/* Tooltip */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md px-3 py-1 rounded text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-white/20">
                            {star.text}
                        </div>
                    </div>
                ))}

                {/* Input Area */}
                <div className="absolute bottom-6 left-6 right-6">
                    <form onSubmit={addStar} className="flex gap-2 bg-white/10 backdrop-blur-md p-1 rounded-xl border border-white/20">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Une petite joie du jour..." 
                            className="flex-1 bg-transparent text-white text-sm px-4 py-2 outline-none placeholder-white/30"
                        />
                        <button type="submit" className="bg-white text-[#0B1026] p-2 rounded-lg hover:bg-skysoft-100 transition-colors">
                            <Star size={16} fill="currentColor"/>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}