import React from 'react';

// 1. NeoMondrian: A complex CSS Grid layout using soft colors and varying spans
export const NeoMondrian: React.FC = () => {
  return (
    <div className="w-full aspect-square md:aspect-[2/1] bg-white border-4 border-slate-800 rounded-xl overflow-hidden shadow-xl my-12">
      <div className="grid grid-cols-4 grid-rows-4 h-full w-full gap-1 bg-slate-800 p-1">
        {/* Row 1 */}
        <div className="col-span-1 row-span-1 bg-salmon-200 hover:bg-salmon-300 transition-colors duration-500"></div>
        <div className="col-span-2 row-span-2 bg-cream-50 flex items-center justify-center">
             <span className="font-serif font-bold text-slate-800 text-xl tracking-widest">ÉQUILIBRE</span>
        </div>
        <div className="col-span-1 row-span-1 bg-skysoft-200"></div>
        
        {/* Row 2 (partial) */}
        <div className="col-span-1 row-span-2 bg-slate-700"></div>
        <div className="col-span-1 row-span-1 bg-salmon-100"></div>
        
        {/* Row 3 */}
        <div className="col-span-1 row-span-1 bg-white"></div>
        <div className="col-span-1 row-span-2 bg-skysoft-400"></div>
        <div className="col-span-1 row-span-1 bg-salmon-300"></div>
        
        {/* Row 4 */}
        <div className="col-span-1 row-span-1 bg-skysoft-100"></div>
        <div className="col-span-1 row-span-1 bg-cream-200"></div>
        <div className="col-span-1 row-span-1 bg-slate-800"></div>
      </div>
    </div>
  );
};

// 2. BlendModeStudy: Overlapping shapes with mix-blend-mode
export const BlendModeStudy: React.FC = () => {
    return (
        <div className="relative h-80 w-full bg-cream-50 rounded-3xl overflow-hidden my-12 flex items-center justify-center border border-slate-100">
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-salmon-400 rounded-full mix-blend-multiply opacity-80 animate-[float_6s_ease-in-out_infinite] -translate-x-12"></div>
                <div className="w-48 h-48 bg-skysoft-400 rounded-full mix-blend-multiply opacity-80 animate-[float_6s_ease-in-out_infinite_reverse] translate-x-12"></div>
                <div className="w-48 h-48 bg-yellow-300 rounded-full mix-blend-multiply opacity-80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-24 animate-pulse"></div>
            </div>
            <div className="relative z-10 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-sm border border-white">
                <span className="font-serif italic text-slate-700">La magie de la superposition</span>
            </div>
        </div>
    )
}

// 3. EditorialSpread: Asymmetric magazine layout
export const EditorialSpread: React.FC = () => {
    return (
        <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-slate-100 my-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 relative aspect-[16/9] md:aspect-auto">
                    <img 
                        src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=800&q=80" 
                        alt="Minimalist Architecture" 
                        className="w-full h-full object-cover rounded-xl grayscale hover:grayscale-0 transition-all duration-700"
                    />
                    <div className="absolute -bottom-4 -right-4 bg-salmon-100 text-salmon-600 px-4 py-6 rounded-xl font-mono text-xs w-32 shadow-lg hidden md:block">
                        FIG 4.2<br/>
                        STRUCTURE<br/>
                        ORGANIQUE
                    </div>
                </div>
                <div className="md:col-span-4 flex flex-col justify-between">
                    <div>
                        <span className="text-6xl font-serif text-slate-200 block mb-[-20px] ml-[-10px]">“</span>
                        <p className="font-serif text-xl leading-relaxed text-slate-800">
                            L'espace vide n'est pas un gaspillage. C'est le poumon de la page.
                        </p>
                    </div>
                    <div className="mt-6 md:mt-0 space-y-2">
                        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full w-2/3 bg-slate-300"></div>
                        </div>
                        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full w-1/3 bg-slate-300"></div>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-widest text-right">Analyse de la densité</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 4. DepthStack: Visual z-index layering
export const DepthStack: React.FC = () => {
    return (
        <div className="relative h-96 flex items-center justify-center my-16 perspective-1000">
            {/* Layer 1 (Back) */}
            <div className="absolute w-64 h-80 bg-slate-100 rounded-3xl transform -rotate-12 scale-90 -translate-x-12 border border-slate-200"></div>
            
            {/* Layer 2 (Middle) */}
            <div className="absolute w-64 h-80 bg-skysoft-100 rounded-3xl transform -rotate-6 scale-95 -translate-x-6 border border-skysoft-200 shadow-lg flex items-end p-6">
                <span className="text-skysoft-300 font-bold text-6xl opacity-20">02</span>
            </div>
            
            {/* Layer 3 (Front) */}
            <div className="absolute w-64 h-80 bg-white rounded-3xl transform rotate-0 scale-100 shadow-2xl border border-slate-50 p-8 flex flex-col justify-between transition-transform hover:-translate-y-2 duration-300">
                <div className="w-10 h-10 bg-salmon-100 rounded-full flex items-center justify-center text-salmon-500">
                    <div className="w-2 h-2 bg-current rounded-full"></div>
                </div>
                <div>
                    <h3 className="font-serif text-2xl font-bold text-slate-800 mb-2">Profondeur</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        L'ombre portée est le seul indice qui indique à notre cerveau que cet objet flotte.
                    </p>
                </div>
            </div>
        </div>
    )
}

// 5. RhythmScale: Typographic hierarchy visualization
export const RhythmScale: React.FC = () => {
    return (
        <div className="bg-slate-900 rounded-3xl p-8 my-12 text-cream-50 overflow-hidden relative">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: 'linear-gradient(0deg, transparent 23px, #ffffff 24px)', backgroundSize: '100% 24px' }}>
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                    <div>
                        <span className="text-xs text-slate-500 font-mono mb-1 block">H1 - 3.75rem (60px)</span>
                        <h1 className="text-5xl md:text-6xl font-serif font-bold leading-none text-salmon-300">Rythme</h1>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 font-mono mb-1 block">H2 - 2.25rem (36px)</span>
                        <h2 className="text-3xl md:text-4xl font-serif leading-tight">La musique du texte</h2>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 font-mono mb-1 block">Body - 1rem (16px)</span>
                        <p className="text-base text-slate-400 leading-relaxed max-w-sm">
                            Comme en musique, le silence entre les notes (l'interlignage) est aussi important que les notes elles-mêmes.
                        </p>
                    </div>
                </div>
                
                <div className="h-full flex items-center justify-center">
                    <div className="flex gap-4 items-end h-40">
                        <div className="w-8 bg-slate-700 rounded-t-lg h-[20%] animate-[pulse_3s_ease-in-out_infinite]"></div>
                        <div className="w-8 bg-slate-600 rounded-t-lg h-[40%] animate-[pulse_3s_ease-in-out_infinite] delay-100"></div>
                        <div className="w-8 bg-skysoft-500 rounded-t-lg h-[100%] animate-[pulse_3s_ease-in-out_infinite] delay-200 shadow-[0_0_15px_rgba(85,155,136,0.5)]"></div>
                        <div className="w-8 bg-salmon-400 rounded-t-lg h-[60%] animate-[pulse_3s_ease-in-out_infinite] delay-300"></div>
                        <div className="w-8 bg-slate-700 rounded-t-lg h-[30%] animate-[pulse_3s_ease-in-out_infinite] delay-400"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}
