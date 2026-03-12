import React, { useState, useEffect, useRef } from 'react';
import { 
  Scissors, Shuffle, Grid, RotateCw, Trash2, 
  Scale, Search, Activity, Save, GitGraph,
  ArrowRight, Check, X, Plus, RefreshCw
} from 'lucide-react';
import { MermaidDiagram } from './SystemComponents';

// 1. The Salami Slicer (Chunking)
export const SalamiSlicer: React.FC = () => {
    const [slices, setSlices] = useState(1);
    
    return (
        <div className="my-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
            <h4 className="font-bold text-slate-700 mb-2 flex items-center justify-center gap-2">
                <Scissors size={18} className="text-salmon-400"/> Salami Slicer
            </h4>
            <p className="text-xs text-slate-400 mb-8">Un gros projet est indigeste. Découpez-le.</p>

            <div className="relative h-16 w-full max-w-md mx-auto bg-salmon-100 rounded-full mb-8 overflow-hidden flex border-4 border-salmon-50">
                {Array.from({ length: slices }).map((_, i) => (
                    <div key={i} className="flex-1 border-r-2 border-white/50 last:border-r-0 flex items-center justify-center relative group">
                        <span className="text-[10px] font-bold text-salmon-600 opacity-0 group-hover:opacity-100 transition-opacity">Tranche {i+1}</span>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-center gap-4">
                <span className="text-xs font-bold text-slate-400">1 Gros morceau</span>
                <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={slices} 
                    onChange={(e) => setSlices(Number(e.target.value))}
                    className="w-48 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-salmon-400"
                />
                <span className="text-xs font-bold text-slate-400">10 Bouchées</span>
            </div>
        </div>
    )
}

// 2. The "No" Generator
export const NoGenerator: React.FC = () => {
    const [phrase, setPhrase] = useState("Non, merci.");
    const [animating, setAnimating] = useState(false);

    const phrases = [
        "Ma batterie sociale est à plat.",
        "C'est un non très doux, mais un non quand même.",
        "Je priorise mon repos ce soir.",
        "Merci d'avoir pensé à moi, mais je passe mon tour.",
        "Mon assiette est déjà pleine.",
        "Je ne suis pas la bonne personne pour ça.",
        "J'ai un rendez-vous avec moi-même."
    ];

    const generate = () => {
        setAnimating(true);
        setTimeout(() => {
            setPhrase(phrases[Math.floor(Math.random() * phrases.length)]);
            setAnimating(false);
        }, 500);
    };

    return (
        <div className="my-12 bg-slate-900 text-white p-8 rounded-3xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-salmon-400 via-purple-400 to-skysoft-400"></div>
            <h4 className="font-serif font-bold mb-8 flex items-center justify-center gap-2">
                <Shuffle size={18} className="text-skysoft-300"/> Générateur de Limites
            </h4>
            
            <div className="h-24 flex items-center justify-center mb-6">
                <p className={`text-xl md:text-2xl font-serif italic transition-all duration-300 ${animating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                    "{phrase}"
                </p>
            </div>

            <button 
                onClick={generate}
                className="px-8 py-3 bg-white text-slate-900 rounded-full font-bold hover:bg-skysoft-200 transition-colors shadow-lg active:scale-95"
            >
                Trouver les mots
            </button>
        </div>
    )
}

// 3. Eisenhower Matrix (Click to Assign)
export const EisenhowerMatrix: React.FC = () => {
    const [tasks, setTasks] = useState([
        { id: 1, text: "Impôts", quadrant: null },
        { id: 2, text: "Logo", quadrant: null },
        { id: 3, text: "Mails", quadrant: null },
        { id: 4, text: "Scroll", quadrant: null },
    ]);
    const [selectedTask, setSelectedTask] = useState<number | null>(null);

    const assign = (q: number) => {
        if (selectedTask !== null) {
            setTasks(tasks.map(t => t.id === selectedTask ? { ...t, quadrant: q as any } : t));
            setSelectedTask(null);
        }
    };

    return (
        <div className="my-12">
            <h4 className="font-bold text-slate-700 text-center mb-6 flex items-center justify-center gap-2">
                <Grid size={18} className="text-slate-400"/> Matrice Tactile
            </h4>

            {/* Task Pool */}
            <div className="flex gap-2 justify-center mb-6 min-h-[3rem]">
                {tasks.filter(t => t.quadrant === null).map(t => (
                    <button 
                        key={t.id}
                        onClick={() => setSelectedTask(t.id)}
                        className={`px-3 py-1 rounded-lg text-sm border-2 transition-all ${selectedTask === t.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'}`}
                    >
                        {t.text}
                    </button>
                ))}
                {tasks.every(t => t.quadrant !== null) && <span className="text-xs text-slate-400 italic">Tout est trié !</span>}
            </div>

            {/* The Matrix */}
            <div className="grid grid-cols-2 gap-2 max-w-md mx-auto aspect-square">
                {/* Do */}
                <div onClick={() => assign(1)} className={`bg-green-50 rounded-tl-3xl p-4 border border-green-100 cursor-pointer hover:bg-green-100 transition-colors relative ${selectedTask ? 'animate-pulse ring-2 ring-green-200' : ''}`}>
                    <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Faire</span>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {tasks.filter(t => t.quadrant === 1).map(t => <span key={t.id} className="text-xs bg-white px-2 py-1 rounded text-slate-600 shadow-sm">{t.text}</span>)}
                    </div>
                </div>
                {/* Plan */}
                <div onClick={() => assign(2)} className={`bg-blue-50 rounded-tr-3xl p-4 border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors relative ${selectedTask ? 'animate-pulse ring-2 ring-blue-200' : ''}`}>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Planifier</span>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {tasks.filter(t => t.quadrant === 2).map(t => <span key={t.id} className="text-xs bg-white px-2 py-1 rounded text-slate-600 shadow-sm">{t.text}</span>)}
                    </div>
                </div>
                {/* Delegate */}
                <div onClick={() => assign(3)} className={`bg-yellow-50 rounded-bl-3xl p-4 border border-yellow-100 cursor-pointer hover:bg-yellow-100 transition-colors relative ${selectedTask ? 'animate-pulse ring-2 ring-yellow-200' : ''}`}>
                    <span className="text-[10px] font-bold text-yellow-600 uppercase tracking-widest">Déléguer</span>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {tasks.filter(t => t.quadrant === 3).map(t => <span key={t.id} className="text-xs bg-white px-2 py-1 rounded text-slate-600 shadow-sm">{t.text}</span>)}
                    </div>
                </div>
                {/* Delete */}
                <div onClick={() => assign(4)} className={`bg-red-50 rounded-br-3xl p-4 border border-red-100 cursor-pointer hover:bg-red-100 transition-colors relative ${selectedTask ? 'animate-pulse ring-2 ring-red-200' : ''}`}>
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Éliminer</span>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {tasks.filter(t => t.quadrant === 4).map(t => <span key={t.id} className="text-xs bg-white px-2 py-1 rounded text-slate-600 shadow-sm">{t.text}</span>)}
                    </div>
                </div>
            </div>
        </div>
    )
}

// 4. The Flywheel (Animated Mermaid)
export const Flywheel: React.FC = () => {
    const [speed, setSpeed] = useState(0);
    
    const push = () => {
        setSpeed(s => Math.min(s + 2, 20)); // Max speed
    };

    // Decrease speed over time (friction)
    useEffect(() => {
        const interval = setInterval(() => {
            setSpeed(s => Math.max(0, s - 0.1));
        }, 100);
        return () => clearInterval(interval);
    }, []);

    const chart = `
    graph TD
        A[Action] --> B[Résultat]
        B --> C[Motivation]
        C --> A
        style A fill:#FFD1D5,stroke:none
        style B fill:#E6F7FF,stroke:none
        style C fill:#F7F5F3,stroke:none
    `;

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-serif font-bold text-slate-700 mb-4 flex items-center gap-2">
                <RotateCw size={18} className="text-skysoft-500"/> La Roue d'Inertie
            </h4>
            
            <div 
                className="relative w-64 h-64 flex items-center justify-center rounded-full bg-slate-50 border-4 border-white shadow-xl overflow-hidden mb-6"
            >
                <div style={{ 
                    animation: speed > 0 ? `spin ${20/speed}s linear infinite` : 'none',
                    transformOrigin: 'center'
                }}>
                    <MermaidDiagram chart={chart} />
                </div>
                {/* Center Hub */}
                <div className="absolute w-4 h-4 bg-slate-800 rounded-full z-10"></div>
            </div>

            <button 
                onClick={push}
                className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold shadow-lg active:scale-95 active:bg-slate-700 transition-all flex items-center gap-2"
            >
                Pousser la roue !
            </button>
            <p className="mt-2 text-xs text-slate-400">Vitesse : {Math.round(speed * 5)}%</p>
        </div>
    )
}

// 5. Brain Dump (Liquid Text)
export const BrainDump: React.FC = () => {
    const [input, setInput] = useState("");
    const [drops, setDrops] = useState<number[]>([]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && input.trim()) {
            setDrops([...drops, Date.now()]);
            setInput("");
        }
    };

    return (
        <div className="bg-skysoft-50 rounded-3xl p-8 my-10 border border-skysoft-100 relative overflow-hidden min-h-[300px]">
            <h4 className="font-bold text-skysoft-700 text-center mb-6 flex items-center justify-center gap-2">
                <Trash2 size={18}/> Vide-Tête Liquide
            </h4>

            <div className="relative z-10">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tapez une pensée et Entrée..."
                    className="w-full bg-white/50 backdrop-blur border border-skysoft-200 rounded-xl p-4 text-center text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white transition-colors"
                />
            </div>

            {/* Ocean */}
            <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-skysoft-400 to-skysoft-200 opacity-50"></div>
            
            {/* Drops */}
            {drops.map(d => (
                <div 
                    key={d}
                    className="absolute left-1/2 -translate-x-1/2 text-slate-500 font-bold text-xs animate-[drop_1.5s_ease-in_forwards]"
                    style={{ top: '80px' }}
                >
                    •
                </div>
            ))}
        </div>
    )
}

// 6. Input / Output Balance
export const InputOutputScale: React.FC = () => {
    const [input, setInput] = useState(50);
    const [output, setOutput] = useState(50);
    
    const tilt = (input - output) * 0.45; // Calculate rotation angle

    return (
        <div className="my-12">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-10 flex items-center justify-center gap-2">
                <Scale size={18} className="text-slate-400"/> Balance Créative
            </h4>

            <div className="relative h-40 w-full max-w-md mx-auto flex items-end justify-center mb-8">
                {/* The Beam */}
                <div 
                    className="w-full h-2 bg-slate-800 rounded-full relative transition-transform duration-500 ease-out"
                    style={{ transform: `rotate(${tilt}deg)` }}
                >
                    {/* Left Pan (Input) */}
                    <div className="absolute left-0 bottom-[-40px] flex flex-col items-center transform -rotate-[${tilt}deg]">
                        <div className="w-0.5 h-10 bg-slate-400"></div>
                        <div className="w-16 h-16 rounded-full bg-skysoft-100 border-2 border-skysoft-300 flex items-center justify-center text-xs font-bold text-skysoft-600 shadow-md">
                            Input
                        </div>
                    </div>
                    {/* Right Pan (Output) */}
                    <div className="absolute right-0 bottom-[-40px] flex flex-col items-center transform -rotate-[${tilt}deg]">
                        <div className="w-0.5 h-10 bg-slate-400"></div>
                        <div className="w-16 h-16 rounded-full bg-salmon-100 border-2 border-salmon-300 flex items-center justify-center text-xs font-bold text-salmon-600 shadow-md">
                            Output
                        </div>
                    </div>
                </div>
                {/* Fulcrum */}
                <div className="absolute bottom-[-20px] w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-b-[30px] border-b-slate-300"></div>
            </div>

            <div className="flex gap-8 justify-center px-4">
                <div className="flex-1 text-center">
                    <span className="text-xs font-bold text-skysoft-500 uppercase">Consommation</span>
                    <input type="range" min="0" max="100" value={input} onChange={e => setInput(Number(e.target.value))} className="w-full h-1 bg-skysoft-100 rounded-lg appearance-none cursor-pointer accent-skysoft-500 mt-2"/>
                </div>
                <div className="flex-1 text-center">
                    <span className="text-xs font-bold text-salmon-500 uppercase">Création</span>
                    <input type="range" min="0" max="100" value={output} onChange={e => setOutput(Number(e.target.value))} className="w-full h-1 bg-salmon-100 rounded-lg appearance-none cursor-pointer accent-salmon-500 mt-2"/>
                </div>
            </div>
            
            {input > output + 20 && <p className="text-center text-xs text-red-400 mt-6 animate-pulse">Attention : Risque de paralysie analytique.</p>}
        </div>
    )
}

// 7. 5 Whys Excavator
export const FiveWhysExcavator: React.FC = () => {
    const [depth, setDepth] = useState(0); // 0 to 5
    
    return (
        <div className="bg-cream-100 rounded-3xl p-8 my-10 border border-white shadow-sm relative min-h-[400px]">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Search size={18} className="text-slate-400"/> Foreuse des "Pourquoi"
            </h4>

            <div className="relative w-full max-w-sm mx-auto h-64 perspective-1000">
                {/* Layers */}
                {[0, 1, 2, 3, 4].map(i => (
                    <div 
                        key={i}
                        onClick={() => setDepth(i + 1)}
                        className={`absolute inset-0 rounded-2xl shadow-lg border-2 flex items-center justify-center cursor-pointer transition-all duration-500 ease-in-out hover:-translate-y-2 ${depth > i ? 'opacity-0 translate-y-20 pointer-events-none' : 'opacity-100'}`}
                        style={{ 
                            zIndex: 5 - i, 
                            backgroundColor: i === 0 ? '#fff' : i === 1 ? '#E6F7FF' : i === 2 ? '#FFDAC1' : i === 3 ? '#FFB7B2' : '#FF9AA2',
                            borderColor: 'white',
                            transform: `scale(${1 - i * 0.05}) translateY(${i * 10}px)`
                        }}
                    >
                        <div className="text-center p-4">
                            <span className="font-serif font-bold text-slate-700 text-lg">Pourquoi ?</span>
                            <p className="text-xs text-slate-500 mt-2">Cliquez pour creuser ({i+1}/5)</p>
                        </div>
                    </div>
                ))}
                
                {/* The Core */}
                <div className="absolute inset-0 flex items-center justify-center z-0 scale-75 mt-10">
                    <div className="bg-slate-800 text-white p-6 rounded-full text-center shadow-inner animate-pulse">
                        <span className="text-2xl">💎</span>
                        <p className="font-bold text-xs mt-2 uppercase tracking-widest">Cause Racine</p>
                    </div>
                </div>
            </div>
            
            {depth > 0 && (
                <button onClick={() => setDepth(0)} className="absolute bottom-4 right-4 text-xs text-slate-400 hover:text-slate-600 underline">
                    Reboucher le trou
                </button>
            )}
        </div>
    )
}

// 8. Forgetting Curve (Interactive Graph)
export const ForgettingCurve: React.FC = () => {
    const [retention, setRetention] = useState(100);
    const [boosts, setBoosts] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setRetention(r => Math.max(10, r - 0.5)); // Natural decay
        }, 100);
        return () => clearInterval(timer);
    }, []);

    const recall = () => {
        setRetention(100);
        setBoosts(b => b + 1);
    };

    // Calculate curve path
    const path = `M0,${100-retention} Q50,100 100,100`; 

    return (
        <div className="my-12 bg-white rounded-3xl p-6 border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <h4 className="font-serif font-bold text-slate-700 flex items-center gap-2"><Activity size={18}/> Courbe de l'Oubli</h4>
                <div className="text-xs font-bold bg-skysoft-100 text-skysoft-600 px-2 py-1 rounded">Rappels : {boosts}</div>
            </div>

            <div className="relative h-40 bg-slate-50 rounded-xl overflow-hidden border-b-2 border-slate-200">
                <div 
                    className="absolute bottom-0 left-0 w-full bg-salmon-300/20 transition-all duration-100 ease-linear"
                    style={{ height: `${retention}%` }}
                ></div>
                <div className="absolute inset-0 flex items-end">
                     {/* Visual representation of curve using simple bars for React simplicity */}
                     {Array.from({length: 20}).map((_, i) => (
                         <div 
                            key={i} 
                            className="flex-1 bg-salmon-400 opacity-20"
                            style={{ height: `${Math.pow(retention/100, (i+1)/5) * 100}%` }}
                         ></div>
                     ))}
                </div>
                <div className="absolute top-2 right-2 text-2xl font-bold text-slate-300">{Math.round(retention)}%</div>
            </div>

            <button 
                onClick={recall}
                className="w-full mt-4 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-skysoft-500 transition-colors shadow-lg"
            >
                <RefreshCw size={16} className="inline mr-2"/> Rappel Espacé
            </button>
        </div>
    )
}

// 9. Promise Jar (Symbolic CTA)
export const PromiseJar: React.FC = () => {
    const [email, setEmail] = useState("");
    const [papers, setPapers] = useState<{id: number, r: number, x: number}[]>([]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!email) return;
        setPapers([...papers, {
            id: Date.now(),
            r: Math.random() * 360,
            x: (Math.random() - 0.5) * 60
        }]);
        setEmail("");
    };

    return (
        <div className="flex flex-col items-center my-12">
            <h4 className="font-bold text-slate-700 mb-8 flex items-center gap-2"><Save size={18} className="text-salmon-400"/> Le Bocal à Promesses</h4>
            
            {/* The Jar */}
            <div className="relative w-40 h-56 border-4 border-slate-300 rounded-b-3xl rounded-t-lg bg-white/50 backdrop-blur-sm mb-8 overflow-hidden shadow-xl">
                <div className="absolute top-0 w-full h-4 bg-slate-200 border-b border-slate-300"></div>
                {/* Papers inside */}
                {papers.map((p) => (
                    <div 
                        key={p.id}
                        className="absolute bottom-0 left-1/2 w-16 h-8 bg-yellow-100 border border-yellow-200 shadow-sm animate-bounce-short"
                        style={{
                            transform: `translate(calc(-50% + ${p.x}px), -${papers.indexOf(p) * 10}px) rotate(${p.r}deg)`,
                            transition: 'all 0.5s ease-out'
                        }}
                    ></div>
                ))}
            </div>

            <form onSubmit={submit} className="flex gap-2 w-full max-w-xs">
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Votre promesse (email)" 
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-salmon-300"
                />
                <button type="submit" className="bg-salmon-400 text-white p-2 rounded-lg hover:bg-salmon-500 transition-colors">
                    <ArrowRight size={20}/>
                </button>
            </form>
        </div>
    )
}

// 10. Binary Decision Tree (React Visual)
export const DecisionTree: React.FC = () => {
    const [step, setStep] = useState(0); // 0: Start, 1: Branch A, 2: Branch B, 3: End A, 4: End B...

    const reset = () => setStep(0);

    return (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm my-10 min-h-[300px] flex flex-col items-center justify-center text-center">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2"><GitGraph size={18}/> Arbre de Décision</h4>
            
            {step === 0 && (
                <div className="animate-fade-in">
                    <p className="text-lg font-medium text-slate-800 mb-6">Le projet est-il aligné avec mes valeurs ?</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setStep(1)} className="px-6 py-2 bg-green-100 text-green-700 rounded-full font-bold hover:bg-green-200">Oui</button>
                        <button onClick={() => setStep(2)} className="px-6 py-2 bg-red-100 text-red-700 rounded-full font-bold hover:bg-red-200">Non</button>
                    </div>
                </div>
            )}

            {step === 1 && (
                <div className="animate-fade-in">
                    <div className="w-0.5 h-8 bg-green-200 mx-auto mb-4"></div>
                    <p className="text-lg font-medium text-slate-800 mb-6">Est-il rentable (financièrement ou émotionnellement) ?</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setStep(3)} className="px-6 py-2 bg-green-100 text-green-700 rounded-full font-bold hover:bg-green-200">Oui</button>
                        <button onClick={() => setStep(4)} className="px-6 py-2 bg-red-100 text-red-700 rounded-full font-bold hover:bg-red-200">Non</button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="animate-fade-in">
                    <div className="w-0.5 h-8 bg-red-200 mx-auto mb-4"></div>
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <X size={32} className="text-red-400"/>
                    </div>
                    <p className="font-bold text-slate-700">Refusez poliment.</p>
                    <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">Recommencer</button>
                </div>
            )}

            {step === 3 && (
                <div className="animate-fade-in">
                    <div className="w-0.5 h-8 bg-green-200 mx-auto mb-4"></div>
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check size={32} className="text-green-500"/>
                    </div>
                    <p className="font-bold text-slate-700">C'est un grand OUI !</p>
                    <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">Recommencer</button>
                </div>
            )}

            {step === 4 && (
                <div className="animate-fade-in">
                    <div className="w-0.5 h-8 bg-red-200 mx-auto mb-4"></div>
                    <p className="font-bold text-slate-700 mb-2">C'est du bénévolat non-aligné.</p>
                    <p className="text-sm text-slate-500">Ne le faites que pour rendre service à un ami proche.</p>
                    <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">Recommencer</button>
                </div>
            )}
        </div>
    )
}