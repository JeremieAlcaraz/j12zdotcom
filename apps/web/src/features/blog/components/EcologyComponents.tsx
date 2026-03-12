import React, { useState, useEffect, useRef } from 'react';
import { Battery, BatteryMedium, BatteryLow, Focus, Sunset, ArrowDown, Wind } from 'lucide-react';

// 1. Attention Battery
export const AttentionBattery: React.FC = () => {
    const [tabs, setTabs] = useState(3);
    
    const getBatteryLevel = () => Math.max(0, 100 - (tabs * 15));
    const level = getBatteryLevel();

    return (
        <div className="my-12 p-8 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                {level > 50 ? <Battery className="text-skysoft-500" /> : level > 20 ? <BatteryMedium className="text-amber-500" /> : <BatteryLow className="text-salmon-500" />}
                Batterie d'Attention
            </h4>
            
            <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-sm mb-6">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-slate-500">Onglets ouverts : {tabs}</span>
                    <div className="flex gap-2">
                        <button onClick={() => setTabs(Math.max(1, tabs - 1))} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200">-</button>
                        <button onClick={() => setTabs(tabs + 1)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200">+</button>
                    </div>
                </div>
                
                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-500 ${level > 50 ? 'bg-skysoft-400' : level > 20 ? 'bg-amber-400' : 'bg-salmon-400'}`}
                        style={{ width: `${level}%` }}
                    />
                </div>
                <p className="text-xs text-center mt-3 text-slate-400">
                    Chaque contexte ouvert draine votre énergie cognitive en arrière-plan.
                </p>
            </div>
        </div>
    );
};

// 2. Focus Bubble
export const FocusBubble: React.FC = () => {
    const [focusTime, setFocusTime] = useState(0);
    const [isFocusing, setIsFocusing] = useState(false);
    const [popped, setPopped] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isFocusing && !popped) {
            interval = setInterval(() => {
                setFocusTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isFocusing, popped]);

    const handleDistraction = () => {
        if (isFocusing) {
            setPopped(true);
            setIsFocusing(false);
            setTimeout(() => {
                setPopped(false);
                setFocusTime(0);
            }, 2000);
        }
    };

    const size = Math.min(300, 100 + focusTime * 5);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Focus size={18} className="text-skysoft-500"/> Bulle de Concentration
            </h4>
            
            <div 
                className="relative w-full max-w-md h-80 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center overflow-hidden cursor-crosshair"
                onMouseLeave={handleDistraction}
            >
                {!isFocusing && !popped && (
                    <button 
                        onClick={() => setIsFocusing(true)}
                        className="z-10 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full text-sm font-bold text-skysoft-600 shadow-sm hover:bg-white transition-colors"
                    >
                        Entrer dans la bulle
                    </button>
                )}
                
                {popped && (
                    <div className="text-salmon-500 font-bold animate-bounce">
                        Pop ! Distraction détectée.
                    </div>
                )}

                <div 
                    className={`absolute rounded-full bg-gradient-to-tr from-skysoft-200/40 to-skysoft-100/10 border border-skysoft-300/30 backdrop-blur-md transition-all duration-1000 ease-out ${popped ? 'opacity-0' : 'opacity-100'}`}
                    style={{ 
                        width: size, 
                        height: size,
                        transform: popped ? 'scale(1.5)' : (isFocusing ? 'scale(1)' : 'scale(0)')
                    }}
                />
                
                {isFocusing && (
                    <div className="absolute bottom-4 text-xs text-slate-400">
                        Ne sortez pas la souris du cadre... ({focusTime}s)
                    </div>
                )}
            </div>
        </div>
    );
};

// 3. Digital Sunset
export const DigitalSunset: React.FC = () => {
    const [time, setTime] = useState(12); // 0 to 24

    const getColors = () => {
        if (time < 6) return 'bg-slate-900 text-slate-300 border-slate-800'; // Night
        if (time < 10) return 'bg-skysoft-50 text-slate-600 border-skysoft-100'; // Morning
        if (time < 18) return 'bg-white text-slate-800 border-slate-100'; // Day
        if (time < 21) return 'bg-orange-50 text-orange-900 border-orange-100'; // Sunset
        return 'bg-slate-800 text-slate-300 border-slate-700'; // Evening
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Sunset size={18} className="text-orange-400"/> Crépuscule Numérique
            </h4>
            
            <div className={`w-full max-w-md p-8 rounded-3xl border transition-colors duration-1000 ${getColors()}`}>
                <div className="text-center mb-8">
                    <div className="text-3xl font-serif font-bold mb-2">
                        {Math.floor(time).toString().padStart(2, '0')}:00
                    </div>
                    <p className="text-sm opacity-70">
                        {time >= 18 ? "L'écran s'adoucit pour préparer le sommeil." : "Lumière optimale pour la concentration."}
                    </p>
                </div>
                
                <input 
                    type="range" 
                    min="0" 
                    max="24" 
                    step="1"
                    value={time}
                    onChange={(e) => setTime(Number(e.target.value))}
                    className="w-full accent-orange-400"
                />
            </div>
        </div>
    );
};

// 4. Scroll Odometer
export const ScrollOdometer: React.FC = () => {
    const [scrollDistance, setScrollDistance] = useState(0);

    const handleScroll = () => {
        setScrollDistance(prev => prev + Math.floor(Math.random() * 10) + 5);
    };

    const meters = (scrollDistance / 100).toFixed(2);

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <ArrowDown size={18} className="text-slate-400"/> Odomètre de Défilement
            </h4>
            
            <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
                <div className="font-mono text-4xl font-bold text-slate-800 mb-2 tracking-widest">
                    {meters} m
                </div>
                <p className="text-sm text-slate-500 mb-6">Distance parcourue virtuellement</p>
                
                <div 
                    className="h-32 overflow-y-scroll bg-slate-50 rounded-xl border border-slate-200 p-4 relative"
                    onScroll={handleScroll}
                >
                    <div className="h-[1000px] flex flex-col items-center">
                        <p className="text-xs text-slate-400 sticky top-4">Scrollez ici pour avancer</p>
                        <div className="w-px h-full bg-gradient-to-b from-slate-200 to-slate-300 mt-4"></div>
                    </div>
                </div>
                
                <div className="mt-4 text-xs text-slate-400">
                    {Number(meters) > 3 ? "Vous avez dépassé la hauteur d'un étage." : "Continuez à scroller."}
                </div>
            </div>
        </div>
    );
};

// 5. Mindful Breathing
export const MindfulBreathing: React.FC = () => {
    const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        if (isActive) {
            if (phase === 'Inhale') {
                timeout = setTimeout(() => setPhase('Hold'), 4000);
            } else if (phase === 'Hold') {
                timeout = setTimeout(() => setPhase('Exhale'), 4000);
            } else if (phase === 'Exhale') {
                timeout = setTimeout(() => setPhase('Inhale'), 4000);
            }
        }
        return () => clearTimeout(timeout);
    }, [phase, isActive]);

    const getScale = () => {
        if (!isActive) return 'scale-100';
        if (phase === 'Inhale') return 'scale-150';
        if (phase === 'Hold') return 'scale-150';
        return 'scale-100';
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Wind size={18} className="text-skysoft-400"/> Respiration Consciente
            </h4>
            
            <div className="w-full max-w-md h-64 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center justify-center relative overflow-hidden">
                <div 
                    className={`absolute w-32 h-32 rounded-full bg-skysoft-200/50 mix-blend-multiply transition-transform duration-[4000ms] ease-in-out flex items-center justify-center ${getScale()}`}
                >
                    <div className="w-24 h-24 rounded-full bg-skysoft-300/50 flex items-center justify-center">
                        <span className={`text-sm font-bold text-skysoft-700 transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                            {phase === 'Inhale' ? 'Inspirez' : phase === 'Hold' ? 'Maintenez' : 'Expirez'}
                        </span>
                    </div>
                </div>
                
                {!isActive && (
                    <button 
                        onClick={() => { setIsActive(true); setPhase('Inhale'); }}
                        className="absolute bottom-6 px-6 py-2 bg-white rounded-full text-sm font-bold text-slate-600 shadow-sm hover:shadow-md transition-all"
                    >
                        Commencer
                    </button>
                )}
                {isActive && (
                    <button 
                        onClick={() => { setIsActive(false); setPhase('Inhale'); }}
                        className="absolute bottom-6 text-xs text-slate-400 hover:text-slate-600"
                    >
                        Arrêter
                    </button>
                )}
            </div>
        </div>
    );
};
