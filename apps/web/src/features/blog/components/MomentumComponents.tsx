import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, Check, Droplets, Mountain, 
  Flag, Trash2, Clock, Calendar, UserCheck,
  Play, Sparkles, Filter
} from 'lucide-react';

// 1. Slow Start Button (Intentional CTA)
export const SlowStartButton: React.FC<{ label: string, onComplete?: () => void }> = ({ label, onComplete }) => {
    const [progress, setProgress] = useState(0);
    const [isHolding, setIsHolding] = useState(false);
    const [completed, setCompleted] = useState(false);
    const intervalRef = useRef<number | null>(null);

    const startHolding = () => setIsHolding(true);
    const stopHolding = () => {
        setIsHolding(false);
        if (!completed) setProgress(0);
    };

    useEffect(() => {
        if (isHolding && !completed) {
            intervalRef.current = window.setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 100) {
                        setCompleted(true);
                        if (onComplete) onComplete();
                        return 100;
                    }
                    return prev + 2; // Speed of filling
                });
            }, 20);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [isHolding, completed, onComplete]);

    return (
        <div className="my-12 flex flex-col items-center">
            <div className="relative group">
                {/* Background Ring */}
                <div className="absolute inset-0 bg-salmon-100 rounded-full blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
                
                <button 
                    onMouseDown={startHolding}
                    onMouseUp={stopHolding}
                    onMouseLeave={stopHolding}
                    onTouchStart={startHolding}
                    onTouchEnd={stopHolding}
                    className={`relative w-64 h-16 rounded-full overflow-hidden border-2 transition-all duration-300 ${completed ? 'border-green-400 bg-green-50 cursor-default' : 'border-salmon-300 bg-white cursor-pointer active:scale-95'}`}
                >
                    {/* Progress Fill */}
                    <div 
                        className={`absolute top-0 left-0 h-full bg-salmon-300 transition-all ease-linear ${completed ? 'bg-green-400' : ''}`}
                        style={{ width: `${progress}%` }}
                    ></div>

                    {/* Text Label */}
                    <div className="absolute inset-0 flex items-center justify-center gap-2 z-10 pointer-events-none">
                        {completed ? (
                            <span className="font-bold text-green-800 flex items-center gap-2 animate-fade-in"><Check size={20}/> Intention Validée</span>
                        ) : (
                            <span className={`font-bold uppercase tracking-widest text-sm transition-colors ${progress > 50 ? 'text-white' : 'text-salmon-500'}`}>
                                {isHolding ? "Maintenez..." : label}
                            </span>
                        )}
                    </div>
                </button>
            </div>
            <p className="mt-4 text-xs text-slate-400 italic">
                {completed ? "L'action est lancée." : "Prenez le temps de vouloir vraiment cliquer."}
            </p>
        </div>
    )
}

// 2. River Flow Kanban (Fluid Organization)
export const RiverFlowKanban: React.FC = () => {
    const [tasks, setTasks] = useState([
        { id: 1, stage: 0, text: "Idée" },
        { id: 2, stage: 1, text: "Brouillon" },
        { id: 3, stage: 2, text: "Publication" }
    ]);

    const advance = (id: number) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, stage: Math.min(t.stage + 1, 2) } : t));
    };

    return (
        <div className="bg-skysoft-50 rounded-3xl p-8 my-10 border border-skysoft-100 relative overflow-hidden">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2 z-10 relative">
                <Droplets className="text-skysoft-500"/> La Rivière du Flux
            </h4>

            {/* The River Background */}
            <div className="absolute top-20 left-0 w-full h-32 bg-gradient-to-r from-skysoft-200 via-skysoft-300 to-blue-300 opacity-30 skew-y-3 transform origin-left"></div>
            
            <div className="grid grid-cols-3 gap-4 relative z-10">
                {/* Stage 0: Source */}
                <div className="flex flex-col gap-4 items-center">
                    <span className="text-xs font-bold text-skysoft-600 uppercase">La Source</span>
                    {tasks.filter(t => t.stage === 0).map(t => (
                        <div key={t.id} onClick={() => advance(t.id)} className="bg-white p-3 rounded-xl shadow-sm border border-skysoft-100 cursor-pointer hover:scale-105 transition-transform w-full text-center text-sm text-slate-600">
                            {t.text}
                        </div>
                    ))}
                    {tasks.filter(t => t.stage === 0).length === 0 && <div className="w-full h-10 border-2 border-dashed border-skysoft-200 rounded-xl opacity-50"></div>}
                </div>

                {/* Stage 1: Courant */}
                <div className="flex flex-col gap-4 items-center mt-8">
                    <span className="text-xs font-bold text-skysoft-600 uppercase">Le Courant</span>
                    {tasks.filter(t => t.stage === 1).map(t => (
                        <div key={t.id} onClick={() => advance(t.id)} className="bg-white p-3 rounded-xl shadow-md border-l-4 border-salmon-300 cursor-pointer hover:scale-105 transition-transform w-full text-center text-sm text-slate-600 animate-float">
                            {t.text}
                        </div>
                    ))}
                </div>

                {/* Stage 2: Océan */}
                <div className="flex flex-col gap-4 items-center mt-16">
                    <span className="text-xs font-bold text-skysoft-600 uppercase">L'Océan</span>
                    {tasks.filter(t => t.stage === 2).map(t => (
                        <div key={t.id} className="bg-skysoft-600 text-white p-3 rounded-xl shadow-sm cursor-default w-full text-center text-sm flex items-center justify-center gap-2">
                            <Check size={12}/> {t.text}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

// 3. Benefit Slider (Visual Transformation CTB)
export const BenefitSlider: React.FC = () => {
    const [val, setVal] = useState(50);

    return (
        <div className="my-12 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm">
            <h4 className="text-center font-bold text-slate-700 mb-8">Visualisez l'impact</h4>
            
            <div className="relative h-48 w-full max-w-md mx-auto bg-slate-50 rounded-2xl overflow-hidden mb-6 border border-slate-100">
                {/* Chaos Layer (Left) */}
                <div className="absolute inset-0 flex items-center justify-center opacity-100" style={{ opacity: 1 - (val/100) }}>
                    <svg viewBox="0 0 100 100" className="w-32 h-32 text-slate-400">
                        <path d="M10,50 Q30,20 50,50 T90,50 M20,30 Q50,90 80,30" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path d="M10,20 L90,80 M90,20 L10,80" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <span className="absolute bottom-4 text-xs font-bold text-slate-400">Confusion</span>
                </div>

                {/* Clarity Layer (Right) */}
                <div className="absolute inset-0 flex items-center justify-center bg-skysoft-50" style={{ opacity: val/100 }}>
                    <div className="w-24 h-24 border-2 border-skysoft-400 rounded-full flex items-center justify-center">
                        <div className="w-16 h-16 bg-skysoft-200 rounded-full"></div>
                    </div>
                    <span className="absolute bottom-4 text-xs font-bold text-skysoft-600">Clarté Absolue</span>
                </div>

                {/* Slider Handle overlay visual */}
                <div className="absolute top-0 bottom-0 w-1 bg-white shadow-xl z-10" style={{ left: `${val}%` }}>
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-slate-400">
                        <ArrowRight size={14} className="rotate-0"/>
                    </div>
                </div>
                
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={val} 
                    onChange={(e) => setVal(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                />
            </div>

            <div className="text-center">
                <button className="px-8 py-3 bg-slate-800 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-skysoft-500 transition-colors">
                    Je veux passer de gauche à droite
                </button>
            </div>
        </div>
    )
}

// 4. Micro Step Ladder (Procrastination Killer)
export const MicroStepLadder: React.FC = () => {
    const [step, setStep] = useState(0);
    const steps = [
        "Ouvrir le document",
        "Écrire le titre",
        "Rédiger une phrase moche",
        "Relire et sourire"
    ];

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-serif font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Mountain size={18} className="text-salmon-400"/> L'Échelle Micro-Action
            </h4>
            <p className="text-xs text-slate-400 mb-8 max-w-xs text-center">Ne regardez pas le sommet. Regardez juste la prochaine marche.</p>

            <div className="flex flex-col-reverse gap-2 w-64">
                {/* Top Goal */}
                <div className={`p-4 rounded-t-xl text-center border-2 border-dashed ${step >= steps.length ? 'bg-salmon-100 border-salmon-300 text-salmon-600' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                    <Flag className="mx-auto mb-1" size={20}/>
                    <span className="text-xs font-bold uppercase">Article Terminé</span>
                </div>

                {/* Steps */}
                {steps.map((s, i) => {
                    const isActive = step === i;
                    const isDone = step > i;
                    const indexReversed = steps.length - 1 - i; // Visual stacking matches logic? actually mapping normal array is fine if flex-col-reverse

                    // We map normally, but CSS reverses visually. So first item in array is visually at bottom.
                    // steps[0] needs to be at bottom. flex-col-reverse does this.
                    
                    return (
                        <div 
                            key={i}
                            onClick={() => step === i ? setStep(s => s + 1) : null}
                            className={`p-3 rounded-lg text-sm font-medium text-center transition-all duration-300 border-b-4 ${
                                isDone ? 'bg-green-100 text-green-700 border-green-200' :
                                isActive ? 'bg-white border-salmon-400 shadow-lg cursor-pointer scale-105 z-10 text-slate-800' :
                                'bg-slate-100 text-slate-400 border-slate-200 opacity-60'
                            }`}
                        >
                            {isDone ? <Check className="mx-auto" size={16}/> : s}
                        </div>
                    )
                }).reverse()} 
                {/* Reverse the map so index 0 is at bottom visual in standard flex-col, OR utilize flex-col-reverse without JS reverse. 
                   Let's stick to flex-col (default) and just map reversed array logic or CSS transform.
                   Actually simplest: just map logic manually.
                */}
            </div>
            
            {step < steps.length && (
                <p className="mt-6 text-xs text-salmon-500 font-bold animate-bounce">
                    Cliquez sur l'étape active pour monter !
                </p>
            )}
        </div>
    )
}

// 5. Decision Funnel (Organization Tool)
export const DecisionFunnel: React.FC = () => {
    const [state, setState] = useState<'input' | 'urgent' | 'important' | 'result'>('input');
    const [answers, setAnswers] = useState({ urgent: false, important: false });

    const reset = () => {
        setState('input');
        setAnswers({ urgent: false, important: false });
    }

    const getResult = () => {
        if (answers.urgent && answers.important) return { text: "Faire maintenant", icon: <Play/>, color: "bg-red-100 text-red-600" };
        if (!answers.urgent && answers.important) return { text: "Planifier", icon: <Calendar/>, color: "bg-blue-100 text-blue-600" };
        if (answers.urgent && !answers.important) return { text: "Déléguer", icon: <UserCheck/>, color: "bg-yellow-100 text-yellow-600" };
        return { text: "Éliminer", icon: <Trash2/>, color: "bg-slate-200 text-slate-500" };
    }

    const res = getResult();

    return (
        <div className="bg-slate-800 text-white rounded-3xl p-8 my-10 max-w-md mx-auto text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-skysoft-500 rounded-full blur-3xl opacity-20"></div>
            
            <h4 className="font-bold mb-6 flex items-center justify-center gap-2 relative z-10">
                <Filter size={18}/> Entonnoir Décisionnel
            </h4>

            <div className="min-h-[12rem] flex items-center justify-center relative z-10">
                {state === 'input' && (
                    <div className="animate-fade-in w-full">
                        <p className="mb-4 text-slate-300">J'ai une nouvelle tâche...</p>
                        <button onClick={() => setState('urgent')} className="w-full py-3 bg-white text-slate-800 rounded-xl font-bold hover:bg-skysoft-100 transition-colors">
                            Traiter la tâche
                        </button>
                    </div>
                )}

                {state === 'urgent' && (
                    <div className="animate-slide-in w-full">
                        <p className="mb-6 text-xl font-serif">Est-ce <span className="text-salmon-300">Urgent</span> ?</p>
                        <div className="flex gap-4 justify-center">
                            <button onClick={() => {setAnswers({...answers, urgent: true}); setState('important')}} className="px-6 py-2 bg-salmon-400 rounded-lg font-bold">Oui</button>
                            <button onClick={() => {setAnswers({...answers, urgent: false}); setState('important')}} className="px-6 py-2 bg-slate-700 rounded-lg font-bold">Non</button>
                        </div>
                    </div>
                )}

                {state === 'important' && (
                    <div className="animate-slide-in w-full">
                        <p className="mb-6 text-xl font-serif">Est-ce <span className="text-skysoft-300">Important</span> ?</p>
                        <div className="flex gap-4 justify-center">
                            <button onClick={() => {setAnswers({...answers, important: true}); setState('result')}} className="px-6 py-2 bg-skysoft-400 rounded-lg text-slate-900 font-bold">Oui</button>
                            <button onClick={() => {setAnswers({...answers, important: false}); setState('result')}} className="px-6 py-2 bg-slate-700 rounded-lg font-bold">Non</button>
                        </div>
                    </div>
                )}

                {state === 'result' && (
                    <div className="animate-scale-in w-full">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${res.color} shadow-lg shadow-white/10`}>
                            {res.icon}
                        </div>
                        <h3 className="text-2xl font-bold mb-6">{res.text}</h3>
                        <button onClick={reset} className="text-xs text-slate-400 underline hover:text-white">Nouvelle tâche</button>
                    </div>
                )}
            </div>
        </div>
    )
}
