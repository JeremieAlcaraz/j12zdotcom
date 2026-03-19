import React, { useState, useEffect, useRef } from 'react';
import { 
  GitMerge, CheckCircle, Target, RefreshCw, 
  PenTool, MousePointer2, Layers, AlertCircle
} from 'lucide-react';
import { MermaidDiagram } from '../SystemComponents';

// 1. Double Diamond Process (Mermaid - Complex & Colored)
export const DoubleDiamondProcess: React.FC = () => {
    const chart = `
    %%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#E6F7FF', 'edgeLabelBackground':'#fff', 'tertiaryColor': '#fff'}}}%%
    graph LR
        subgraph Problem [Espace du Problème]
            A((Départ)) --> B{Découvrir}
            B --> C[Recherche]
            B --> D[Interviews]
            B --> E[Veille]
            C & D & E --> F{Définir}
            F --> G((Brief))
        end
        
        subgraph Solution [Espace de la Solution]
            G --> H{Développer}
            H --> I[Idéation]
            H --> J[Prototypage]
            H --> K[Tests]
            I & J & K --> L{Livrer}
            L --> M((Résultat))
        end

        style A fill:#FFD1D5,stroke:#FF9AA2,stroke-width:2px
        style G fill:#B5EAD7,stroke:#95DBC4,stroke-width:2px
        style M fill:#FFD1D5,stroke:#FF9AA2,stroke-width:2px,color:#333
        
        style B fill:#fff,stroke:#FF9AA2,stroke-width:2px,stroke-dasharray: 5 5
        style F fill:#fff,stroke:#FF9AA2,stroke-width:2px,stroke-dasharray: 5 5
        style H fill:#fff,stroke:#75BBA8,stroke-width:2px,stroke-dasharray: 5 5
        style L fill:#fff,stroke:#75BBA8,stroke-width:2px,stroke-dasharray: 5 5

        linkStyle 0,1,2,3,4,5,6 stroke:#FF9AA2,stroke-width:2px
        linkStyle 7,8,9,10,11,12 stroke:#75BBA8,stroke-width:2px
    `;

    return (
        <div className="my-12">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-2">Le Double Diamant</h4>
            <p className="text-center text-xs text-slate-400 mb-6">Diverger pour explorer, Converger pour décider.</p>
            <MermaidDiagram chart={chart} />
        </div>
    );
};

// 2. Swiss Cheese Model (Visual Metaphor for Habits/Safety)
export const SwissCheeseModel: React.FC = () => {
    const [aligned, setAligned] = useState(false);

    return (
        <div className="bg-slate-900 rounded-3xl p-8 my-10 overflow-hidden relative min-h-[300px] flex items-center justify-center">
            <h4 className="absolute top-6 left-6 text-white font-bold z-20 flex items-center gap-2">
                <Layers size={18} className="text-salmon-400"/> Modèle du Fromage Suisse
            </h4>
            
            <div className="relative w-full max-w-lg h-40 flex items-center perspective-1000">
                {/* The "Ray" of failure/success */}
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-red-500 rounded-full transition-all duration-1000 z-0 ${aligned ? 'w-full shadow-[0_0_20px_rgba(239,68,68,0.8)]' : 'w-1/4'}`}></div>

                {/* Layer 1 */}
                <div className="absolute left-[10%] w-32 h-40 bg-cream-100 rounded-xl border-4 border-slate-700 shadow-xl flex items-center justify-center animate-[float_4s_ease-in-out_infinite]">
                    <div className="w-8 h-8 bg-slate-900 rounded-full absolute top-10 left-8"></div>
                    <div className="w-6 h-6 bg-slate-900 rounded-full absolute bottom-8 right-6"></div>
                    <span className="text-xs font-bold text-slate-500 absolute bottom-2">Outils</span>
                </div>

                {/* Layer 2 */}
                <div className="absolute left-[40%] w-32 h-40 bg-skysoft-100 rounded-xl border-4 border-slate-700 shadow-xl flex items-center justify-center animate-[float_5s_ease-in-out_infinite_reverse]">
                    <div className="w-10 h-10 bg-slate-900 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                    <div className="w-4 h-4 bg-slate-900 rounded-full absolute top-4 right-4"></div>
                    <span className="text-xs font-bold text-skysoft-600 absolute bottom-2">Routine</span>
                </div>

                {/* Layer 3 */}
                <div className="absolute left-[70%] w-32 h-40 bg-salmon-100 rounded-xl border-4 border-slate-700 shadow-xl flex items-center justify-center animate-[float_6s_ease-in-out_infinite]">
                    <div className="w-8 h-8 bg-slate-900 rounded-full absolute bottom-10 left-4"></div>
                    {aligned && <div className="w-12 h-12 bg-slate-900 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-red-500"></div>}
                    <span className="text-xs font-bold text-salmon-600 absolute bottom-2">Mental</span>
                </div>
            </div>

            <div className="absolute bottom-6 z-20 flex flex-col items-center gap-2">
                <button 
                    onMouseEnter={() => setAligned(true)}
                    onMouseLeave={() => setAligned(false)}
                    className="px-6 py-2 bg-white text-slate-900 rounded-full text-xs font-bold hover:bg-red-50 transition-colors shadow-lg cursor-pointer"
                >
                    Aligner les trous (Simuler l'échec/succès)
                </button>
                <p className="text-[10px] text-slate-500">Aucune couche n'est parfaite. C'est leur superposition qui protège.</p>
            </div>
        </div>
    )
}

// 3. Impact / Effort Plot (Interactive Matrix)
export const ImpactEffortPlot: React.FC = () => {
    const [dots, setDots] = useState<{x: number, y: number, id: number}[]>([]);
    
    const addDot = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setDots([...dots, {x, y, id: Date.now()}]);
    };

    return (
        <div className="my-12 bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2"><Target size={18} className="text-skysoft-500"/> Matrice Impact / Effort</h4>
                <button onClick={() => setDots([])} className="text-xs text-salmon-400 font-bold hover:underline">Réinitialiser</button>
            </div>
            
            <div className="relative w-full aspect-square bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair overflow-hidden" onClick={addDot}>
                {/* Axes */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-slate-300 z-0"></div>
                <div className="absolute bottom-0 left-0 w-px h-full bg-slate-300 z-0"></div>
                
                {/* Labels */}
                <span className="absolute bottom-2 right-4 text-[10px] font-bold text-slate-400 uppercase">Effort →</span>
                <span className="absolute top-4 left-2 text-[10px] font-bold text-slate-400 uppercase writing-vertical rotate-180">Impact →</span>

                {/* Quadrants Backgrounds */}
                <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-green-50/50 flex items-center justify-center pointer-events-none border-r border-b border-dashed border-slate-200">
                    <span className="text-green-300 font-bold text-lg opacity-50">Quick Wins</span>
                </div>
                <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-blue-50/50 flex items-center justify-center pointer-events-none border-b border-dashed border-slate-200">
                    <span className="text-blue-300 font-bold text-lg opacity-50">Projets</span>
                </div>
                <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-yellow-50/50 flex items-center justify-center pointer-events-none border-r border-dashed border-slate-200">
                    <span className="text-yellow-300 font-bold text-lg opacity-50">Fillers</span>
                </div>
                <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-red-50/50 flex items-center justify-center pointer-events-none">
                    <span className="text-red-300 font-bold text-lg opacity-50">Ingrats</span>
                </div>

                {/* Dots */}
                {dots.map(d => (
                    <div 
                        key={d.id}
                        className="absolute w-4 h-4 bg-slate-800 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 animate-scale-in"
                        style={{ left: `${d.x}%`, top: `${d.y}%` }}
                    ></div>
                ))}
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">Cliquez pour placer vos tâches.</p>
        </div>
    )
}

// 4. Mindset Flipper (Educational Card)
export const MindsetFlipper: React.FC = () => {
    return (
        <div className="my-12">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-8 flex items-center justify-center gap-2">
                <RefreshCw size={18} className="text-skysoft-500"/> Reframe Your Mind
            </h4>
            
            <div className="flex flex-col md:flex-row gap-6 justify-center">
                {/* Card 1 */}
                <div className="group perspective-1000 w-64 h-40 cursor-pointer">
                    <div className="relative w-full h-full transition-transform duration-500 transform-style-3d group-hover:rotate-y-180">
                        {/* Front (Fixed) */}
                        <div className="absolute inset-0 backface-hidden bg-slate-100 rounded-2xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center shadow-sm">
                            <div className="text-2xl mb-2">🔒</div>
                            <p className="font-bold text-slate-600">"Je ne suis pas bon à ça."</p>
                            <span className="text-[10px] text-slate-400 uppercase mt-2">Mindset Fixe</span>
                        </div>
                        {/* Back (Growth) */}
                        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-skysoft-100 rounded-2xl border border-skysoft-200 p-6 flex flex-col items-center justify-center text-center shadow-md">
                            <div className="text-2xl mb-2">🌱</div>
                            <p className="font-bold text-skysoft-700">"Je peux apprendre à le faire."</p>
                            <span className="text-[10px] text-skysoft-500 uppercase mt-2">Mindset Croissance</span>
                        </div>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="group perspective-1000 w-64 h-40 cursor-pointer">
                    <div className="relative w-full h-full transition-transform duration-500 transform-style-3d group-hover:rotate-y-180">
                        {/* Front (Fixed) */}
                        <div className="absolute inset-0 backface-hidden bg-slate-100 rounded-2xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center shadow-sm">
                            <div className="text-2xl mb-2">😣</div>
                            <p className="font-bold text-slate-600">"J'abandonne, c'est trop dur."</p>
                            <span className="text-[10px] text-slate-400 uppercase mt-2">Mindset Fixe</span>
                        </div>
                        {/* Back (Growth) */}
                        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-salmon-100 rounded-2xl border border-salmon-200 p-6 flex flex-col items-center justify-center text-center shadow-md">
                            <div className="text-2xl mb-2">🧗‍♀️</div>
                            <p className="font-bold text-salmon-600">"C'est un challenge intéressant."</p>
                            <span className="text-[10px] text-salmon-400 uppercase mt-2">Mindset Croissance</span>
                        </div>
                    </div>
                </div>
            </div>
            <p className="text-center text-xs text-slate-400 mt-6">Survolez pour changer de perspective.</p>
        </div>
    )
}

// 5. Commitment Stamp (Playful CTA)
export const CommitmentStamp: React.FC = () => {
    const [text, setText] = useState("");
    const [stamped, setStamped] = useState(false);

    const handleStamp = () => {
        if (text.trim().length > 0) {
            setStamped(true);
        }
    };

    return (
        <div className="bg-cream-50 rounded-xl p-8 my-10 border border-cream-200 relative max-w-md mx-auto overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-repeating-linear-gradient(45deg, #F7F5F3, #F7F5F3 10px, #fff 10px, #fff 20px)"></div>
            
            <h4 className="font-serif font-bold text-slate-800 text-center mb-6">Contrat Envers Soi-Même</h4>
            
            <div className="bg-white p-6 shadow-sm border border-slate-100 rounded-lg relative">
                <p className="text-sm text-slate-500 mb-4">Je m'engage aujourd'hui à :</p>
                <input 
                    type="text" 
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="ex: écrire 200 mots..."
                    disabled={stamped}
                    className="w-full border-b-2 border-slate-200 pb-2 mb-6 font-serif text-lg text-slate-700 focus:outline-none focus:border-salmon-300 bg-transparent placeholder-slate-300"
                />
                
                <div className="flex justify-end">
                    <button 
                        onClick={handleStamp}
                        disabled={stamped || text.length === 0}
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-salmon-400 transition-colors disabled:opacity-50"
                    >
                        <PenTool size={14}/> Signer
                    </button>
                </div>

                {/* The Stamp */}
                {stamped && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-salmon-400 text-salmon-400 rounded-full w-40 h-40 flex items-center justify-center transform -rotate-12 opacity-0 animate-[stamp_0.4s_ease-in_forwards]">
                        <div className="text-center">
                            <CheckCircle size={32} className="mx-auto mb-1"/>
                            <span className="font-black text-xl uppercase block">Validé</span>
                            <span className="text-[10px] font-bold uppercase tracking-widest">Avec Douceur</span>
                        </div>
                    </div>
                )}
            </div>
            
            {stamped && <p className="text-center text-xs text-salmon-400 mt-4 animate-fade-in">Bravo. C'est acté.</p>}
        </div>
    )
}
