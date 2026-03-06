import React, { useState, useEffect, useRef } from 'react';
import { 
  Flower, Clock, Eye, Search, Trash2, Archive, 
  Wind, AlertCircle, MessageCircle, Sparkles,
  ArrowRight, ThumbsUp, X
} from 'lucide-react';

// 1. Pomodoro Petals (Organic Timer)
export const PomodoroPetals: React.FC = () => {
    const [petals, setPetals] = useState(0);
    const [active, setActive] = useState(false);
    
    // Simulate time passing faster for demo
    useEffect(() => {
        let interval: any;
        if (active && petals < 12) { // 12 petals = full flower
            interval = setInterval(() => {
                setPetals(p => p + 1);
            }, 1000);
        } else if (petals >= 12) {
            setActive(false);
        }
        return () => clearInterval(interval);
    }, [active, petals]);

    const reset = () => {
        setActive(false);
        setPetals(0);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Flower size={18} className="text-salmon-400"/> Pétales Pomodoro
            </h4>
            
            <div className="relative w-48 h-48 flex items-center justify-center bg-cream-50 rounded-full border-4 border-white shadow-xl mb-6">
                {/* Center */}
                <div className="absolute w-12 h-12 bg-yellow-300 rounded-full z-20 shadow-inner flex items-center justify-center">
                    <span className="text-yellow-600 font-bold text-xs">{petals * 5}m</span>
                </div>
                
                {/* Petals */}
                {Array.from({length: 12}).map((_, i) => (
                    <div 
                        key={i}
                        className={`absolute w-8 h-20 bg-gradient-to-t from-salmon-100 to-salmon-300 rounded-full origin-bottom transition-all duration-700 ease-out border border-white/50 ${i < petals ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
                        style={{ 
                            transform: `rotate(${i * 30}deg) translateY(-50%)`,
                            top: '50%',
                            left: 'calc(50% - 1rem)', // Center horizontally minus half width
                            transformOrigin: '50% 100%' // Pivot at bottom
                        }}
                    ></div>
                ))}
            </div>

            <div className="flex gap-4">
                {!active && petals < 12 && (
                    <button onClick={() => setActive(true)} className="px-6 py-2 bg-slate-800 text-white rounded-full text-xs font-bold hover:bg-salmon-400 transition-colors">
                        Faire fleurir le temps
                    </button>
                )}
                {active && (
                    <button onClick={() => setActive(false)} className="px-6 py-2 bg-slate-200 text-slate-600 rounded-full text-xs font-bold hover:bg-slate-300 transition-colors">
                        Pause
                    </button>
                )}
                {(petals > 0 || petals === 12) && !active && (
                    <button onClick={reset} className="px-6 py-2 bg-white border border-slate-200 text-slate-500 rounded-full text-xs font-bold hover:text-salmon-500 transition-colors">
                        Récolter & Recommencer
                    </button>
                )}
            </div>
            <p className="mt-4 text-xs text-slate-400">Le temps n'est pas perdu, il se transforme en beauté.</p>
        </div>
    )
}

// 2. Perspective Glass (Cognitive Reframing)
export const PerspectiveGlass: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState({x: 50, y: 50}); // Percentages

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setPos({x, y});
    };

    return (
        <div className="my-12">
            <h4 className="font-bold text-slate-700 text-center mb-6 flex items-center justify-center gap-2">
                <Eye size={18} className="text-skysoft-500"/> Loupe de Perspective
            </h4>
            
            <div 
                ref={containerRef}
                onMouseMove={handleMouseMove}
                className="relative w-full max-w-md mx-auto h-40 bg-slate-100 rounded-2xl overflow-hidden cursor-none border border-slate-200 shadow-inner group"
            >
                {/* Negative Text (Background) */}
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                    <p className="font-serif text-2xl text-slate-400 font-bold blur-[1px]">
                        "Je suis encore en retard, c'est une catastrophe."
                    </p>
                </div>

                {/* The Lens (Foreground Mask) */}
                <div 
                    className="absolute w-32 h-32 rounded-full bg-white shadow-2xl border-4 border-skysoft-300 flex items-center justify-center overflow-hidden pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-10"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                >
                    {/* Position inner text opposite to lens movement to simulate fixed background but different content */}
                    <div 
                        className="absolute w-[448px] h-40 flex items-center justify-center p-8 text-center bg-skysoft-50"
                        style={{ 
                            left: `calc(50% - ${pos.x}%)`, // Counter-movement logic simplified for fixed container size
                            top: `calc(50% - ${pos.y}%)`,
                            transform: `translate(${(pos.x - 50) * 2}%, ${(pos.y - 50) * 2}%)` // Fine tuning alignment
                        }}
                    >
                        <p className="font-serif text-xl text-skysoft-700 font-bold">
                            "J'arrive à mon rythme. L'essentiel est d'être présent."
                        </p>
                    </div>
                </div>
            </div>
            <p className="text-center mt-4 text-xs text-slate-400">Passez la loupe pour changer l'histoire que vous vous racontez.</p>
        </div>
    )
}

// 3. Unsub Swipe (Digital Minimalism Game)
export const UnsubSwipe: React.FC = () => {
    const [cards, setCards] = useState([
        {id: 1, name: "Newsletter 'Hustle Hard'", color: "bg-red-100"},
        {id: 2, name: "Promo -50% Chaussures", color: "bg-yellow-100"},
        {id: 3, name: "Daily Tech News (Jamais lu)", color: "bg-slate-100"},
    ]);
    const [score, setScore] = useState(0);

    const swipe = (direction: 'left' | 'right') => {
        if (cards.length === 0) return;
        if (direction === 'right') setScore(s => s + 1); // Right = Unsubscribe/Free space
        
        // Remove top card
        const newCards = [...cards];
        newCards.pop();
        setCards(newCards);
    };

    return (
        <div className="my-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center min-h-[350px]">
            <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Trash2 size={18} className="text-slate-400"/> Zen du Désabonnement
            </h4>
            <div className="bg-skysoft-50 px-3 py-1 rounded-full text-[10px] font-bold text-skysoft-600 mb-8 uppercase tracking-widest">
                Espace Mental Gagné : {score} unités
            </div>

            <div className="relative w-64 h-40 mb-8">
                {cards.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50 rounded-2xl border-2 border-dashed border-cream-200 text-slate-400 text-sm">
                        Boîte de réception vide ✨
                    </div>
                ) : (
                    cards.map((c, i) => (
                        <div 
                            key={c.id}
                            className={`absolute inset-0 rounded-2xl shadow-lg border border-white p-6 flex flex-col items-center justify-center text-center transition-all duration-300 ${c.color}`}
                            style={{ 
                                zIndex: i, 
                                transform: `scale(${1 - (cards.length - 1 - i) * 0.05}) translateY(${(cards.length - 1 - i) * 10}px)`,
                                opacity: 1 - (cards.length - 1 - i) * 0.2
                            }}
                        >
                            <span className="font-bold text-slate-700 mb-2">{c.name}</span>
                            <span className="text-xs text-slate-500">Reçu il y a 3 jours</span>
                        </div>
                    ))
                )}
            </div>

            <div className="flex gap-4">
                <button 
                    onClick={() => swipe('left')}
                    disabled={cards.length === 0}
                    className="w-12 h-12 rounded-full bg-cream-100 text-slate-500 flex items-center justify-center hover:bg-cream-200 disabled:opacity-50 transition-colors"
                    title="Garder"
                >
                    <Archive size={18}/>
                </button>
                <button 
                    onClick={() => swipe('right')}
                    disabled={cards.length === 0}
                    className="w-16 h-16 rounded-full bg-salmon-400 text-white flex items-center justify-center hover:bg-salmon-500 shadow-lg shadow-salmon-200 disabled:opacity-50 transition-colors"
                    title="Se désabonner"
                >
                    <Trash2 size={24}/>
                </button>
            </div>
            <p className="mt-6 text-xs text-slate-400">Droite pour jeter, Gauche pour garder.</p>
        </div>
    )
}

// 4. Expectation Balloon (Stress Management)
export const ExpectationBalloon: React.FC = () => {
    const [size, setSize] = useState(50); // 0 to 150
    const [popped, setPopped] = useState(false);

    const inflate = () => {
        if (popped) return;
        setSize(s => {
            const newSize = s + 10;
            if (newSize > 130) {
                setPopped(true);
                return 130;
            }
            return newSize;
        });
    };

    const deflate = () => {
        if (popped) {
            setPopped(false);
            setSize(30);
            return;
        }
        setSize(s => Math.max(20, s - 10));
    };

    const getZoneColor = () => {
        if (size < 60) return "text-skysoft-400 fill-skysoft-400";
        if (size < 100) return "text-yellow-400 fill-yellow-400";
        return "text-red-400 fill-red-400";
    };

    return (
        <div className="my-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center overflow-hidden">
            <h4 className="font-serif font-bold text-slate-700 mb-8 flex items-center justify-center gap-2">
                <Wind size={18} className="text-slate-400"/> Ballon des Attentes
            </h4>

            <div className="h-48 flex items-center justify-center relative mb-6">
                {popped ? (
                    <div className="animate-ping text-4xl">💥</div>
                ) : (
                    <div 
                        className={`transition-all duration-300 ease-out flex items-center justify-center ${getZoneColor()}`}
                        style={{ transform: `scale(${size / 50})` }}
                    >
                        <svg width="100" height="120" viewBox="0 0 100 120" className="drop-shadow-xl">
                            <path d="M50,115 C50,115 55,100 50,95 C10,90 0,10 50,10 C100,10 90,90 50,95 C45,100 50,115 50,115" fill="currentColor" opacity="0.8"/>
                            <path d="M30,30 Q40,20 60,30" fill="none" stroke="white" strokeWidth="3" opacity="0.5"/>
                        </svg>
                        <span className="absolute text-white text-[10px] font-bold drop-shadow-md">
                            {size > 100 ? "Danger" : size > 60 ? "Flow" : "Cool"}
                        </span>
                    </div>
                )}
                
                {/* Limit Line */}
                <div className="absolute top-4 w-full border-t-2 border-dashed border-red-200 opacity-50 flex justify-center">
                    <span className="bg-white px-2 text-[8px] text-red-300 -mt-2">Point de Rupture</span>
                </div>
            </div>

            <div className="flex justify-center gap-4">
                <button 
                    onClick={inflate}
                    disabled={popped}
                    className="px-6 py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                >
                    + Exigence
                </button>
                <button 
                    onClick={deflate}
                    className="px-6 py-2 bg-skysoft-100 text-skysoft-600 rounded-lg text-xs font-bold hover:bg-skysoft-200"
                >
                    {popped ? "Réparer (Pardonner)" : "Lâcher du lest"}
                </button>
            </div>
            <p className="mt-4 text-xs text-slate-400">
                {popped ? "Trop de pression. Le ballon a éclaté." : "Gardez une pression saine."}
            </p>
        </div>
    )
}

// 5. Empathy Translator (Text Tool)
export const EmpathyTranslator: React.FC = () => {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState("");
    const [loading, setLoading] = useState(false);

    const translate = () => {
        if (!input) return;
        setLoading(true);
        setTimeout(() => {
            // Simple mock logic
            let soft = "Bonjour, merci pour votre retour. ";
            if (input.toLowerCase().includes("non")) soft += "Je comprends votre demande, mais je ne pourrai pas y répondre favorablement cette fois-ci. ";
            else if (input.toLowerCase().includes("retard")) soft += "J'aurai besoin d'un peu plus de temps pour vous livrer quelque chose de qualité. ";
            else if (input.toLowerCase().includes("nul")) soft += "Je pense que nous pouvons explorer d'autres pistes pour améliorer ce résultat. ";
            else soft += "Prenons le temps d'en discuter calmement pour trouver une solution alignée.";
            
            soft += "Belle journée.";
            setOutput(soft);
            setLoading(false);
        }, 800);
    };

    return (
        <div className="bg-cream-100 rounded-3xl p-8 my-10 border border-white shadow-sm">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <MessageCircle size={18} className="text-salmon-400"/> Traducteur Empathique
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 mb-2 block">Version Brute (Pensée)</label>
                    <textarea 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ex: C'est pas ce que j'avais demandé..."
                        className="w-full h-32 p-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white placeholder-slate-300 resize-none"
                    />
                </div>
                <div className="relative">
                    <label className="text-[10px] uppercase font-bold text-salmon-400 mb-2 block flex items-center gap-1"><Sparkles size={10}/> Version Douce</label>
                    <div className="w-full h-32 p-4 rounded-xl border border-salmon-100 bg-salmon-50/50 text-sm text-slate-700 overflow-y-auto">
                        {loading ? (
                            <span className="flex items-center gap-2 text-salmon-400 animate-pulse">
                                <Sparkles size={14} className="animate-spin"/> Adoucissement en cours...
                            </span>
                        ) : output ? (
                            <span className="animate-fade-in">{output}</span>
                        ) : (
                            <span className="text-slate-300 italic">La traduction apparaîtra ici...</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="text-center mt-6">
                <button 
                    onClick={translate}
                    disabled={!input || loading}
                    className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold shadow-lg hover:bg-skysoft-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                >
                    Adoucir le ton <ArrowRight size={16}/>
                </button>
            </div>
        </div>
    )
}