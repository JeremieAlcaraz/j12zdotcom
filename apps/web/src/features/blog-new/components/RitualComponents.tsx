import React, { useState, useEffect } from 'react';
import { 
  Moon, Sun, Coffee, Book, RefreshCw, 
  Wind, Heart, Sparkles, Check, Droplets,
  Feather, PenTool, Image as ImageIcon
} from 'lucide-react';

// 1. Moon Phase Tracker (Business & Energy)
export const MoonPhaseTracker: React.FC = () => {
    return (
        <div className="bg-slate-900 text-cream-50 rounded-3xl p-8 my-10 flex flex-col md:flex-row items-center gap-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800 rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
            
            <div className="relative z-10 w-24 h-24 flex-shrink-0">
                <div className="absolute inset-0 bg-cream-100 rounded-full blur-xl opacity-20 animate-pulse"></div>
                <div className="w-full h-full bg-gradient-to-tr from-slate-700 to-cream-100 rounded-full shadow-inner flex items-center justify-center border border-slate-600">
                    <div className="w-20 h-20 bg-slate-900 rounded-full relative -ml-8"></div>
                </div>
            </div>
            
            <div className="relative z-10 text-center md:text-left">
                <div className="text-xs font-bold tracking-[0.2em] text-salmon-300 uppercase mb-2">Phase Actuelle</div>
                <h3 className="font-serif text-2xl font-bold mb-2">Lune Croissante</h3>
                <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
                    L'énergie monte. C'est le moment idéal pour lancer des projets, passer à l'action et sortir de sa zone de confort.
                </p>
                <div className="mt-4 flex gap-2 justify-center md:justify-start">
                    <span className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] uppercase font-bold text-skysoft-300 border border-slate-700">Action</span>
                    <span className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] uppercase font-bold text-skysoft-300 border border-slate-700">Lancement</span>
                </div>
            </div>
        </div>
    )
}

// 2. Affirmation Card (Flip interaction)
export const AffirmationCard: React.FC = () => {
    const [flipped, setFlipped] = useState(false);

    return (
        <div className="perspective-1000 my-12 h-64 cursor-pointer group" onClick={() => setFlipped(!flipped)}>
            <div className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
                {/* Front */}
                <div className="absolute inset-0 backface-hidden bg-white border-2 border-salmon-100 rounded-2xl flex flex-col items-center justify-center shadow-lg hover:shadow-xl transition-shadow p-8">
                    <div className="w-16 h-16 bg-salmon-50 rounded-full flex items-center justify-center mb-4">
                        <Sparkles className="text-salmon-400" size={32} />
                    </div>
                    <h4 className="font-serif font-bold text-slate-700 text-xl text-center">Un message pour toi</h4>
                    <p className="text-xs text-slate-400 mt-4 uppercase tracking-widest">Retourner la carte</p>
                </div>

                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-salmon-400 to-salmon-300 rounded-2xl flex flex-col items-center justify-center text-white p-8 shadow-lg">
                    <p className="font-serif text-2xl text-center italic leading-relaxed">
                        "Je suis assez. Mon rythme est le bon rythme."
                    </p>
                    <div className="mt-6 w-8 h-1 bg-white/50 rounded-full"></div>
                </div>
            </div>
        </div>
    )
}

// 3. Daily Ritual Stack
export const DailyRitualStack: React.FC = () => {
    const [steps, setSteps] = useState([
        { id: 1, text: "Boire un grand verre d'eau", done: false },
        { id: 2, text: "5 minutes de silence", done: false },
        { id: 3, text: "Écrire 3 gratitudes", done: false },
    ]);

    const toggle = (id: number) => {
        setSteps(steps.map(s => s.id === id ? {...s, done: !s.done} : s));
    };

    return (
        <div className="my-12 relative">
             <h4 className="font-serif font-bold text-slate-700 mb-8 text-center">Routine du Matin</h4>
             <div className="flex flex-col items-center gap-4">
                 {steps.map((step, i) => (
                     <div 
                        key={step.id}
                        onClick={() => toggle(step.id)}
                        className={`w-full max-w-md p-4 rounded-xl shadow-sm border transition-all duration-300 cursor-pointer flex items-center justify-between group ${step.done ? 'bg-skysoft-50 border-skysoft-200 translate-x-4 opacity-50' : 'bg-white border-slate-100 hover:-translate-y-1 hover:shadow-md'}`}
                        style={{ marginLeft: i * 10 }}
                     >
                         <span className={`font-medium ${step.done ? 'text-skysoft-600 line-through' : 'text-slate-600'}`}>{step.text}</span>
                         <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${step.done ? 'bg-skysoft-400 border-skysoft-400 text-white' : 'border-slate-200 text-transparent group-hover:border-salmon-300'}`}>
                             <Check size={14} />
                         </div>
                     </div>
                 ))}
             </div>
        </div>
    )
}

// 4. Tea Brew Timer
export const TeaBrewTimer: React.FC = () => {
    const [timeLeft, setTimeLeft] = useState(180); // 3 min default
    const [active, setActive] = useState(false);

    useEffect(() => {
        let interval: any;
        if (active && timeLeft > 0) {
            interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
        } else if (timeLeft === 0) {
            setActive(false);
        }
        return () => clearInterval(interval);
    }, [active, timeLeft]);

    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s < 10 ? '0'+s : s}`;
    };

    return (
        <div className="bg-cream-100 rounded-full w-64 h-64 mx-auto my-12 flex flex-col items-center justify-center border-4 border-white shadow-xl shadow-cream-200 relative">
            <Coffee className="text-slate-300 absolute top-8" size={24} />
            <div className="text-5xl font-mono text-slate-700 font-bold mb-2">{formatTime(timeLeft)}</div>
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-4">Temps d'infusion</p>
            <button 
                onClick={() => setActive(!active)}
                className={`px-6 py-2 rounded-full text-xs font-bold transition-colors ${active ? 'bg-slate-300 text-slate-500' : 'bg-salmon-400 text-white hover:bg-salmon-500'}`}
            >
                {active ? 'Pause' : 'Démarrer'}
            </button>
            {/* Steam animation when active */}
            {active && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-2">
                    <div className="w-1 h-8 bg-white/50 rounded-full animate-ping"></div>
                    <div className="w-1 h-12 bg-white/50 rounded-full animate-ping delay-100"></div>
                </div>
            )}
        </div>
    )
}

// 5. Vision Board Grid
export const VisionBoardGrid: React.FC = () => {
    const images = [
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=300&q=80"
    ];
    
    return (
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm my-10 rotate-1 hover:rotate-0 transition-transform duration-500">
            <div className="flex items-center justify-between mb-4 px-2">
                <h4 className="font-serif font-bold text-slate-700">Vision 2024</h4>
                <ImageIcon size={16} className="text-slate-300"/>
            </div>
            <div className="grid grid-cols-2 gap-2">
                {images.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                        <img src={src} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                ))}
            </div>
            <div className="mt-4 text-center">
                <button className="text-xs font-bold text-salmon-400 border-b border-salmon-200 hover:text-salmon-500">Créer mon tableau de vision</button>
            </div>
        </div>
    )
}

// 6. Journal Prompt Generator
export const JournalPrompt: React.FC = () => {
    const prompts = [
        "Qu'est-ce qui m'a donné de l'énergie aujourd'hui ?",
        "De quoi ai-je besoin de me pardonner ?",
        "Si je ne pouvais pas échouer, que ferais-je ?",
        "Quelle est la chose la plus douce que j'ai vue ce matin ?"
    ];
    const [current, setCurrent] = useState(0);

    const next = () => setCurrent((current + 1) % prompts.length);

    return (
        <div className="bg-skysoft-50 border border-skysoft-100 rounded-2xl p-8 my-10 text-center">
            <Book className="mx-auto text-skysoft-400 mb-4" size={24} />
            <p className="text-xs text-skysoft-600 uppercase tracking-widest mb-4">Question du Jour</p>
            <h3 className="font-serif text-xl text-slate-700 italic mb-8 min-h-[3rem] transition-all animate-fade-in">
                "{prompts[current]}"
            </h3>
            <button 
                onClick={next}
                className="flex items-center gap-2 mx-auto px-4 py-2 bg-white text-slate-500 rounded-full text-xs font-bold shadow-sm hover:text-skysoft-500 transition-colors"
            >
                <RefreshCw size={12} />
                Nouvelle question
            </button>
        </div>
    )
}

// 7. Energy Aligner
export const EnergyAligner: React.FC = () => {
    const [val, setVal] = useState(50);
    
    return (
        <div className="flex items-center gap-6 my-12 bg-white p-6 rounded-3xl border border-slate-100">
            <div className="h-40 w-3 bg-slate-100 rounded-full relative">
                <div 
                    className="absolute bottom-0 w-full rounded-full bg-gradient-to-t from-skysoft-300 via-salmon-300 to-yellow-300 transition-all duration-300"
                    style={{ height: `${val}%` }}
                ></div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={val}
                    onChange={(e) => setVal(Number(e.target.value))}
                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer appearance-slider-vertical"
                />
            </div>
            <div className="flex-1">
                <h4 className="font-serif font-bold text-slate-700 mb-2">Check-in Énergétique</h4>
                <p className="text-sm text-slate-500 mb-4">Où se situe votre jauge intérieure avant de commencer à travailler ?</p>
                <div className="text-2xl font-bold text-slate-800">
                    {val < 30 ? "Besoin de repos" : val > 70 ? "Prêt(e) à décoller" : "Équilibre stable"}
                </div>
            </div>
        </div>
    )
}

// 8. Habit Watercolor
export const HabitWatercolor: React.FC = () => {
    const [days, setDays] = useState(Array(7).fill(false));

    const toggle = (i: number) => {
        const newDays = [...days];
        newDays[i] = !newDays[i];
        setDays(newDays);
    };

    return (
        <div className="my-10 text-center">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center justify-center gap-2"><Feather size={16}/> Rituel d'Écriture</h4>
            <div className="flex justify-center gap-3">
                {days.map((d, i) => (
                    <button 
                        key={i}
                        onClick={() => toggle(i)}
                        className={`w-10 h-10 rounded-full border-2 transition-all duration-500 relative overflow-hidden ${d ? 'border-transparent' : 'border-slate-200 bg-white'}`}
                    >
                        {d && (
                            <div className="absolute inset-0 bg-salmon-300 rounded-full animate-scale-in blur-sm opacity-80"></div>
                        )}
                        <span className={`relative z-10 text-[10px] font-bold ${d ? 'text-white' : 'text-slate-300'}`}>J{i+1}</span>
                    </button>
                ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Chaque jour est une touche de couleur.</p>
        </div>
    )
}

// 9. Work Mode Toggle
export const WorkModeToggle: React.FC = () => {
    const [mode, setMode] = useState<'create' | 'admin' | 'rest'>('create');

    return (
        <div className={`rounded-3xl p-8 my-10 transition-colors duration-700 ${mode === 'create' ? 'bg-salmon-50' : mode === 'admin' ? 'bg-skysoft-50' : 'bg-cream-100'}`}>
            <h4 className="font-serif font-bold text-slate-700 text-center mb-6">Mode de Travail</h4>
            <div className="flex justify-center gap-4">
                <button 
                    onClick={() => setMode('create')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl w-24 transition-all ${mode === 'create' ? 'bg-white shadow-md scale-105' : 'hover:bg-white/50'}`}
                >
                    <PenTool size={20} className={mode === 'create' ? 'text-salmon-400' : 'text-slate-400'} />
                    <span className="text-xs font-bold text-slate-600">Création</span>
                </button>
                <button 
                    onClick={() => setMode('admin')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl w-24 transition-all ${mode === 'admin' ? 'bg-white shadow-md scale-105' : 'hover:bg-white/50'}`}
                >
                    <Check size={20} className={mode === 'admin' ? 'text-skysoft-400' : 'text-slate-400'} />
                    <span className="text-xs font-bold text-slate-600">Admin</span>
                </button>
                <button 
                    onClick={() => setMode('rest')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl w-24 transition-all ${mode === 'rest' ? 'bg-white shadow-md scale-105' : 'hover:bg-white/50'}`}
                >
                    <Coffee size={20} className={mode === 'rest' ? 'text-slate-500' : 'text-slate-400'} />
                    <span className="text-xs font-bold text-slate-600">Repos</span>
                </button>
            </div>
            <p className="text-center mt-6 text-sm text-slate-500 animate-fade-in">
                {mode === 'create' ? "Éteignez les notifications. Place à l'imagination." : 
                 mode === 'admin' ? "Efficacité douce. Une tâche après l'autre." : 
                 "Fermez les yeux. Respirez. Rien n'est urgent."}
            </p>
        </div>
    )
}

// 10. Breathing Guide (Visual Pacer)
export const BreathingGuide: React.FC = () => {
    return (
        <div className="my-12 text-center">
            <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                {/* Expands and contracts */}
                <div className="absolute inset-0 bg-skysoft-200 rounded-full opacity-50 animate-[ping_8s_ease-in-out_infinite]"></div>
                <div className="absolute inset-4 bg-skysoft-300 rounded-full opacity-60 animate-[ping_8s_ease-in-out_infinite_reverse]"></div>
                
                <div className="relative z-10 bg-white p-6 rounded-full shadow-lg w-24 h-24 flex items-center justify-center">
                    <Wind className="text-skysoft-500" size={32} />
                </div>
            </div>
            <h4 className="font-serif font-bold text-slate-700 mt-6">Cohérence Cardiaque</h4>
            <div className="flex justify-center gap-8 mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span>Inspire (4s)</span>
                <span>Retiens (7s)</span>
                <span>Expire (8s)</span>
            </div>
        </div>
    )
}