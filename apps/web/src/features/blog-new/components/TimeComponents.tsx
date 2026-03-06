import React, { useState, useEffect } from 'react';
import { Hourglass, Hand, EyeOff, Image as ImageIcon, Lock } from 'lucide-react';

// 1. Hourglass Loader
export const HourglassLoader: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    const startLoading = () => {
        setLoading(true);
        setProgress(0);
        let current = 0;
        const interval = setInterval(() => {
            current += 1;
            setProgress(current);
            if (current >= 100) {
                clearInterval(interval);
                setTimeout(() => setLoading(false), 500);
            }
        }, 30); // 3 seconds total
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Hourglass size={18} className="text-amber-500"/> Sablier Numérique
            </h4>
            
            <div className="w-full max-w-md bg-slate-50 p-8 rounded-3xl border border-slate-100 flex flex-col items-center justify-center min-h-[200px]">
                {!loading ? (
                    <button 
                        onClick={startLoading}
                        className="px-6 py-3 bg-white text-slate-600 rounded-full shadow-sm hover:shadow-md transition-all font-medium text-sm"
                    >
                        Lancer une tâche lente
                    </button>
                ) : (
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-12 h-16 border-2 border-slate-300 rounded-lg overflow-hidden flex flex-col">
                            <div className="flex-1 bg-amber-100/50 relative">
                                <div 
                                    className="absolute bottom-0 left-0 w-full bg-amber-200 transition-all duration-75"
                                    style={{ height: `${100 - progress}%` }}
                                />
                            </div>
                            <div className="h-px w-full bg-slate-300 relative">
                                <div className="absolute left-1/2 -translate-x-1/2 w-1 h-full bg-amber-300" />
                            </div>
                            <div className="flex-1 bg-amber-100/50 relative">
                                <div 
                                    className="absolute bottom-0 left-0 w-full bg-amber-200 transition-all duration-75"
                                    style={{ height: `${progress}%` }}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-slate-400 animate-pulse">Prenez une grande inspiration...</p>
                    </div>
                )}
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center">L'attente n'est pas un bug, c'est une fonctionnalité pour ralentir.</p>
        </div>
    );
};

// 2. Patience Button
export const PatienceButton: React.FC = () => {
    const [progress, setProgress] = useState(0);
    const [isHolding, setIsHolding] = useState(false);
    const [confirmed, setConfirmed] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isHolding && progress < 100 && !confirmed) {
            interval = setInterval(() => {
                setProgress(p => {
                    if (p >= 95) {
                        setConfirmed(true);
                        setIsHolding(false);
                        return 100;
                    }
                    return p + 5;
                });
            }, 100);
        } else if (!isHolding && progress > 0 && !confirmed) {
            interval = setInterval(() => {
                setProgress(p => Math.max(0, p - 10));
            }, 50);
        }
        return () => clearInterval(interval);
    }, [isHolding, progress, confirmed]);

    const reset = () => {
        setConfirmed(false);
        setProgress(0);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Hand size={18} className="text-skysoft-500"/> Bouton de Patience
            </h4>
            
            <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center min-h-[150px] justify-center">
                {confirmed ? (
                    <div className="text-center animate-fade-in">
                        <div className="w-12 h-12 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                            ✓
                        </div>
                        <p className="text-sm font-bold text-slate-700 mb-4">Action confirmée avec intention.</p>
                        <button onClick={reset} className="text-xs text-slate-400 hover:text-slate-600 underline">Recommencer</button>
                    </div>
                ) : (
                    <button
                        onMouseDown={() => setIsHolding(true)}
                        onMouseUp={() => setIsHolding(false)}
                        onMouseLeave={() => setIsHolding(false)}
                        onTouchStart={() => setIsHolding(true)}
                        onTouchEnd={() => setIsHolding(false)}
                        className="relative overflow-hidden px-8 py-4 rounded-full bg-slate-100 text-slate-600 font-medium text-sm transition-transform active:scale-95 select-none"
                    >
                        <div 
                            className="absolute top-0 left-0 h-full bg-skysoft-200 transition-all duration-100 ease-linear"
                            style={{ width: `${progress}%` }}
                        />
                        <span className="relative z-10">Maintenir pour confirmer</span>
                    </button>
                )}
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center max-w-xs">Empêche les actions impulsives en exigeant 2 secondes d'attention soutenue.</p>
        </div>
    );
};

// 3. Memory Fader
export const MemoryFader: React.FC = () => {
    const [text, setText] = useState("");
    const [opacity, setOpacity] = useState(1);

    useEffect(() => {
        if (text.length > 0) {
            setOpacity(1);
            const timeout = setTimeout(() => {
                setOpacity(0);
            }, 3000);
            return () => clearTimeout(timeout);
        }
    }, [text]);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <EyeOff size={18} className="text-slate-400"/> L'Encre Éphémère
            </h4>
            
            <div className="w-full max-w-md bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Écrivez quelque chose. Cela disparaîtra bientôt..."
                    className="w-full h-32 bg-transparent resize-none focus:outline-none text-slate-600 font-serif text-lg transition-opacity duration-[5000ms] ease-in"
                    style={{ opacity: text ? opacity : 1 }}
                />
                <div className="flex justify-between items-center mt-2 border-t border-slate-200 pt-2">
                    <span className="text-xs text-slate-400">Pour écrire sans s'attacher au résultat.</span>
                    <button onClick={() => {setText(""); setOpacity(1)}} className="text-xs text-slate-400 hover:text-slate-600">Effacer</button>
                </div>
            </div>
        </div>
    );
};

// 4. Slow Reveal Image
export const SlowRevealImage: React.FC = () => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <ImageIcon size={18} className="text-salmon-400"/> Révélation Lente
            </h4>
            
            <div 
                className="relative w-full max-w-md aspect-video rounded-3xl overflow-hidden cursor-crosshair group bg-slate-100"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <img 
                    src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Nature"
                    className={`w-full h-full object-cover transition-all duration-[3000ms] ease-in-out ${isHovered ? 'filter-none scale-100' : 'blur-xl grayscale scale-110'}`}
                />
                <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${isHovered ? 'opacity-0' : 'opacity-100'}`}>
                    <span className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-bold text-slate-600 tracking-widest uppercase">
                        Survolez et patientez
                    </span>
                </div>
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center max-w-xs">L'image ne se dévoile qu'à ceux qui prennent le temps de s'y attarder.</p>
        </div>
    );
};

// 5. Time Capsule
export const TimeCapsule: React.FC = () => {
    const [message, setMessage] = useState("");
    const [locked, setLocked] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);

    const lockCapsule = () => {
        if (!message) return;
        setLocked(true);
        setTimeLeft(10); // 10 seconds for demo
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (locked && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(t => t - 1);
            }, 1000);
        } else if (locked && timeLeft === 0) {
            // Unlock
        }
        return () => clearInterval(interval);
    }, [locked, timeLeft]);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Lock size={18} className="text-slate-600"/> Capsule Temporelle
            </h4>
            
            <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                {!locked ? (
                    <div className="flex flex-col gap-4 animate-fade-in">
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Un message pour votre vous du futur..."
                            className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 resize-none"
                        />
                        <button 
                            onClick={lockCapsule}
                            disabled={!message}
                            className="bg-slate-800 text-white py-3 rounded-xl text-sm font-bold hover:bg-slate-700 disabled:opacity-50 transition-colors"
                        >
                            Sceller la capsule (10s)
                        </button>
                    </div>
                ) : timeLeft > 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 animate-fade-in">
                        <Lock size={32} className="text-slate-300 mb-4 animate-pulse" />
                        <div className="font-mono text-2xl font-bold text-slate-700 mb-2">00:{timeLeft.toString().padStart(2, '0')}</div>
                        <p className="text-xs text-slate-400">La capsule est scellée. Impossible de l'ouvrir avant le temps imparti.</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-4 animate-fade-in">
                        <div className="w-full p-6 bg-skysoft-50 rounded-2xl border border-skysoft-100 mb-4">
                            <p className="text-slate-700 font-serif italic text-center">"{message}"</p>
                        </div>
                        <button 
                            onClick={() => {setLocked(false); setMessage("");}}
                            className="text-xs text-slate-400 hover:text-slate-600 underline"
                        >
                            Enfouir un nouveau message
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
