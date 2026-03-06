import React, { useState, useEffect } from 'react';
import { Heart, MessageSquare, Users, Radio, Sparkles } from 'lucide-react';

// 1. Active Listening
export const ActiveListening: React.FC = () => {
    const [isTyping, setIsTyping] = useState(false);
    const [message, setMessage] = useState("");
    const [chat, setChat] = useState<{sender: string, text: string}[]>([]);

    const simulateReply = () => {
        if (!message) return;
        setChat(prev => [...prev, { sender: 'me', text: message }]);
        setMessage("");
        setIsTyping(true);
        
        setTimeout(() => {
            setIsTyping(false);
            setChat(prev => [...prev, { sender: 'other', text: "Je comprends ce que tu ressens. Prends ton temps." }]);
        }, 4000);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <MessageSquare size={18} className="text-skysoft-500"/> Écoute Active
            </h4>
            
            <div className="w-full max-w-md bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col h-80">
                <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2">
                    {chat.map((msg, i) => (
                        <div key={i} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`px-4 py-2 rounded-2xl max-w-[80%] text-sm ${msg.sender === 'me' ? 'bg-salmon-200 text-salmon-900 rounded-br-sm' : 'bg-white border border-slate-200 text-slate-600 rounded-bl-sm'}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="px-4 py-3 rounded-2xl bg-white border border-slate-200 rounded-bl-sm flex gap-1 items-center">
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="relative">
                    <input 
                        type="text" 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && simulateReply()}
                        disabled={isTyping}
                        placeholder={isTyping ? "Écoutez..." : "Votre message..."}
                        className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none transition-colors ${isTyping ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white border-slate-200 focus:border-skysoft-400 text-slate-600'}`}
                    />
                    {isTyping && (
                        <div className="absolute -top-8 left-0 text-xs text-skysoft-500 font-medium animate-pulse">
                            L'interface vous invite à patienter...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// 2. Digital Warmth
export const DigitalWarmth: React.FC = () => {
    const [warmth, setWarmth] = useState(50);

    const getStyles = () => {
        if (warmth < 33) return {
            bg: 'bg-slate-100',
            border: 'border-slate-300 rounded-none',
            text: 'text-slate-800 font-mono',
            content: "ERREUR 404: Ressource introuvable. Veuillez contacter l'administrateur système."
        };
        if (warmth < 66) return {
            bg: 'bg-white',
            border: 'border-slate-200 rounded-lg',
            text: 'text-slate-600 font-sans',
            content: "Oups, cette page n'existe pas. Vérifiez l'URL ou retournez à l'accueil."
        };
        return {
            bg: 'bg-salmon-50',
            border: 'border-salmon-100 rounded-3xl',
            text: 'text-salmon-800 font-serif',
            content: "Il semble que vous vous soyez égaré. Prenez une grande inspiration, et reprenons le chemin ensemble."
        };
    };

    const styles = getStyles();

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Heart size={18} className="text-salmon-400"/> Chaleur Numérique
            </h4>
            
            <div className="w-full max-w-md flex flex-col gap-8">
                <div className={`p-8 transition-all duration-700 ease-out border shadow-sm min-h-[160px] flex items-center justify-center text-center ${styles.bg} ${styles.border}`}>
                    <p className={`transition-all duration-700 ${styles.text}`}>
                        {styles.content}
                    </p>
                </div>
                
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs text-slate-400 font-medium px-1">
                        <span>Froid / Robotique</span>
                        <span>Chaud / Humain</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={warmth}
                        onChange={(e) => setWarmth(Number(e.target.value))}
                        className="w-full accent-salmon-400"
                    />
                </div>
            </div>
        </div>
    );
};

// 3. Shared Presence
export const SharedPresence: React.FC = () => {
    const [isPresent, setIsPresent] = useState(false);
    const [others, setOthers] = useState(0);

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        if (isPresent) {
            timeout = setTimeout(() => {
                setOthers(Math.floor(Math.random() * 3) + 1);
            }, 2000);
        } else {
            setOthers(0);
        }
        return () => clearTimeout(timeout);
    }, [isPresent]);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Users size={18} className="text-skysoft-500"/> Présence Partagée
            </h4>
            
            <div className="w-full max-w-md h-64 bg-slate-900 rounded-3xl border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]"></div>
                
                <button 
                    onMouseDown={() => setIsPresent(true)}
                    onMouseUp={() => setIsPresent(false)}
                    onMouseLeave={() => setIsPresent(false)}
                    onTouchStart={() => setIsPresent(true)}
                    onTouchEnd={() => setIsPresent(false)}
                    className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-1000 select-none ${isPresent ? 'bg-skysoft-400 shadow-[0_0_40px_rgba(117,187,168,0.6)] scale-110' : 'bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700'}`}
                >
                    <span className={`text-xs font-medium ${isPresent ? 'text-white' : ''}`}>
                        {isPresent ? 'Présent' : 'Maintenir'}
                    </span>
                </button>

                {/* Other users appearing */}
                {others > 0 && Array.from({length: others}).map((_, i) => (
                    <div 
                        key={i}
                        className="absolute w-8 h-8 rounded-full bg-salmon-400/80 blur-sm animate-pulse"
                        style={{
                            top: `${20 + Math.random() * 60}%`,
                            left: `${10 + Math.random() * 80}%`,
                            animationDelay: `${i * 0.5}s`,
                            animationDuration: `${2 + Math.random()}s`
                        }}
                    />
                ))}

                {others > 0 && (
                    <div className="absolute bottom-6 text-xs text-skysoft-200/70 animate-fade-in">
                        {others} autre{others > 1 ? 's' : ''} personne{others > 1 ? 's' : ''} partage{others > 1 ? 'nt' : ''} ce moment.
                    </div>
                )}
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center max-w-xs">Parfois, il suffit de savoir que l'on n'est pas seul.</p>
        </div>
    );
};

// 4. Kindness Ripple
export const KindnessRipple: React.FC = () => {
    const [ripples, setRipples] = useState<{id: number, x: number, y: number, color: string}[]>([]);

    const colors = ['bg-salmon-300', 'bg-skysoft-300', 'bg-amber-300', 'bg-purple-300'];

    const addRipple = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const id = Date.now();
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        setRipples(prev => [...prev, {id, x, y, color}]);
        
        setTimeout(() => {
            setRipples(prev => prev.filter(r => r.id !== id));
        }, 2000);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Sparkles size={18} className="text-amber-400"/> Onde de Bienveillance
            </h4>
            
            <div 
                className="w-full max-w-md h-64 bg-slate-50 rounded-3xl border border-slate-100 relative overflow-hidden cursor-pointer flex items-center justify-center group"
                onClick={addRipple}
            >
                <div className="text-slate-400 font-medium text-sm group-hover:scale-105 transition-transform">
                    Cliquez n'importe où
                </div>

                {ripples.map(ripple => (
                    <div 
                        key={ripple.id}
                        className={`absolute rounded-full ${ripple.color} opacity-50 mix-blend-multiply animate-[ripple_2s_ease-out_forwards] pointer-events-none`}
                        style={{
                            left: ripple.x,
                            top: ripple.y,
                            transform: 'translate(-50%, -50%)',
                        }}
                    />
                ))}
            </div>
            <style>{`
                @keyframes ripple {
                    0% { width: 0px; height: 0px; opacity: 0.8; }
                    100% { width: 500px; height: 500px; opacity: 0; }
                }
            `}</style>
        </div>
    );
};

// 5. Empathy Bridge
export const EmpathyBridge: React.FC = () => {
    const [overlap, setOverlap] = useState(0); // 0 to 100

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Radio size={18} className="text-purple-400"/> Pont d'Empathie
            </h4>
            
            <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
                <div className="relative w-full h-40 flex items-center justify-center mb-8">
                    {/* Left Circle (Me) */}
                    <div 
                        className="absolute w-32 h-32 rounded-full bg-skysoft-200/80 mix-blend-multiply flex items-center justify-center transition-all duration-200"
                        style={{ transform: `translateX(-${50 - overlap/2}%)` }}
                    >
                        <span className="text-xs font-bold text-skysoft-700">Moi</span>
                    </div>
                    
                    {/* Right Circle (Them) */}
                    <div 
                        className="absolute w-32 h-32 rounded-full bg-salmon-200/80 mix-blend-multiply flex items-center justify-center transition-all duration-200"
                        style={{ transform: `translateX(${50 - overlap/2}%)` }}
                    >
                        <span className="text-xs font-bold text-salmon-700">L'Autre</span>
                    </div>

                    {/* Intersection text */}
                    <div 
                        className="absolute z-10 text-xs font-bold text-purple-800 transition-opacity duration-300"
                        style={{ opacity: overlap > 80 ? 1 : 0 }}
                    >
                        Nous
                    </div>
                </div>
                
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={overlap}
                    onChange={(e) => setOverlap(Number(e.target.value))}
                    className="w-full accent-purple-400"
                />
                <p className="text-xs text-slate-400 mt-4 text-center">
                    {overlap < 30 ? "Deux mondes séparés." : overlap < 80 ? "Trouver un terrain d'entente." : "Compréhension mutuelle."}
                </p>
            </div>
        </div>
    );
};
