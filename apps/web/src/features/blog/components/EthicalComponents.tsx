import React, { useState, useEffect } from 'react';
import { 
  Shield, Volume2, Volume1, VolumeX, Sprout, 
  ArrowRight, AlertCircle, CheckCircle2, Heart,
  Zap, Battery, BatteryCharging
} from 'lucide-react';

// 1. Consent Slider (vs Aggressive Cookie Banner)
export const ConsentSlider: React.FC = () => {
  const [level, setLevel] = useState(1);
  
  const levels = [
    { label: "Strict", desc: "Juste le nécessaire pour que le site fonctionne.", icon: <Shield size={16}/> },
    { label: "Équilibré", desc: "Permet d'améliorer nos performances.", icon: <Heart size={16}/> },
    { label: "Permissif", desc: "Nous aide à personnaliser votre expérience.", icon: <Zap size={16}/> }
  ];

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-8 my-10 shadow-sm">
      <h4 className="font-serif font-bold text-slate-800 mb-2">Vos données, votre choix</h4>
      <p className="text-sm text-slate-500 mb-8">Plutôt que de tout "Accepter" aveuglément, choisissez le niveau d'intimité qui vous convient.</p>
      
      <div className="relative mb-8 px-4">
        <div className="absolute top-1/2 left-0 w-full h-2 bg-cream-100 rounded-full -translate-y-1/2"></div>
        <div 
            className="absolute top-1/2 left-0 h-2 bg-salmon-300 rounded-full -translate-y-1/2 transition-all duration-500"
            style={{ width: `${(level / 2) * 100}%` }}
        ></div>
        
        <div className="relative flex justify-between">
            {[0, 1, 2].map((lvl) => (
                <button 
                    key={lvl}
                    onClick={() => setLevel(lvl)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${level >= lvl ? 'bg-salmon-400 border-salmon-400 text-white scale-110 shadow-md' : 'bg-white border-cream-200 text-cream-300 hover:border-salmon-200'}`}
                >
                    {levels[lvl].icon}
                </button>
            ))}
        </div>
      </div>

      <div className="bg-cream-50 rounded-2xl p-4 transition-all duration-300 animate-fade-in text-center">
         <span className="font-bold text-salmon-500 block mb-1">{levels[level].label}</span>
         <span className="text-xs text-slate-500">{levels[level].desc}</span>
      </div>
    </div>
  );
};

// 2. Noise Canceling Switch
export const NoiseCancelingSwitch: React.FC = () => {
    const [noise, setNoise] = useState(2); // 0: Silence, 1: Whisper, 2: Normal
    
    return (
        <div className="bg-slate-800 text-white rounded-3xl p-8 my-10 relative overflow-hidden">
            {/* Visual Noise Elements */}
            <div className={`absolute top-4 right-4 bg-red-500 w-4 h-4 rounded-full transition-opacity duration-500 ${noise < 2 ? 'opacity-0' : 'opacity-100 animate-pulse'}`}></div>
            <div className={`absolute bottom-10 left-10 text-slate-600 text-[100px] font-bold leading-none select-none transition-opacity duration-700 ${noise === 0 ? 'opacity-0' : noise === 1 ? 'opacity-5' : 'opacity-10'}`}>BRUIT</div>

            <div className="relative z-10">
                <h4 className="font-serif font-bold text-xl mb-6 flex items-center gap-2">
                    {noise === 0 ? <VolumeX className="text-skysoft-300"/> : noise === 1 ? <Volume1 className="text-skysoft-300"/> : <Volume2 className="text-salmon-300"/>}
                    Réduction de Bruit Visuel
                </h4>
                
                <div className="flex gap-2 bg-slate-700/50 p-1 rounded-xl w-fit">
                    <button onClick={() => setNoise(0)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${noise === 0 ? 'bg-skysoft-400 text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Silence</button>
                    <button onClick={() => setNoise(1)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${noise === 1 ? 'bg-skysoft-400 text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Murmure</button>
                    <button onClick={() => setNoise(2)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${noise === 2 ? 'bg-salmon-400 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Ville</button>
                </div>
                
                <p className="mt-6 text-sm text-slate-300 h-10 transition-all">
                    {noise === 0 ? "Aucune notification. Juste le contenu et vous." : 
                     noise === 1 ? "Les alertes importantes uniquement, en noir et blanc." : 
                     "Mode par défaut : Badges rouges, pop-ups et animations."}
                </p>
            </div>
        </div>
    )
}

// 3. Digital Garden Plant
export const DigitalGardenPlant: React.FC = () => {
    const [growth, setGrowth] = useState(0);
    const [watered, setWatered] = useState(false);

    useEffect(() => {
        if (watered && growth < 100) {
            const timer = setInterval(() => {
                setGrowth(g => Math.min(g + 1, 100));
            }, 50);
            return () => clearInterval(timer);
        }
    }, [watered, growth]);

    return (
        <div className="flex flex-col items-center my-12">
             <div className="relative w-40 h-40 flex items-end justify-center bg-cream-100 rounded-full mb-6 border-4 border-white shadow-sm overflow-hidden">
                 {/* Soil */}
                 <div className="absolute bottom-0 w-full h-4 bg-amber-900/20"></div>
                 
                 {/* Plant Stem */}
                 <div 
                    className="w-2 bg-green-400 rounded-t-full origin-bottom transition-all duration-300 ease-out"
                    style={{ height: `${growth * 0.8}%` }}
                 >
                    {/* Leaves */}
                    <div className={`absolute bottom-[20%] -left-4 w-4 h-4 bg-green-400 rounded-tr-xl rounded-bl-xl transition-all duration-500 delay-100 ${growth > 30 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}></div>
                    <div className={`absolute bottom-[50%] -right-4 w-5 h-5 bg-green-400 rounded-tl-xl rounded-br-xl transition-all duration-500 delay-300 ${growth > 60 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}></div>
                    
                    {/* Flower */}
                     <div className={`absolute -top-6 -left-3 w-8 h-8 transition-all duration-700 delay-700 ${growth >= 90 ? 'scale-100 opacity-100 rotate-0' : 'scale-0 opacity-0 -rotate-180'}`}>
                        <div className="absolute inset-0 bg-salmon-300 rounded-full animate-ping opacity-20"></div>
                        <Sprout className="text-salmon-500 w-full h-full fill-current" />
                     </div>
                 </div>
             </div>
             
             {!watered ? (
                 <button 
                    onClick={() => setWatered(true)}
                    className="px-6 py-3 bg-skysoft-200 text-skysoft-600 font-bold rounded-2xl hover:bg-skysoft-300 hover:text-white transition-all shadow-sm flex items-center gap-2"
                 >
                    <Sprout size={18}/> Planter une idée
                 </button>
             ) : (
                 <p className="text-salmon-400 font-serif italic animate-fade-in">La patience porte ses fruits.</p>
             )}
        </div>
    )
}

// 4. Pattern Transformer (Dark to Light)
export const PatternTransformer: React.FC = () => {
    const [isDark, setIsDark] = useState(true);

    return (
        <div className="my-12">
            <div className="flex justify-center mb-4">
                <button 
                    onClick={() => setIsDark(!isDark)}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-salmon-400 transition-colors"
                >
                    <Zap size={14} className={isDark ? "text-slate-400" : "text-salmon-400"} />
                    Basculer le Pattern
                </button>
            </div>
            
            <div className={`relative overflow-hidden rounded-3xl transition-all duration-700 ${isDark ? 'bg-slate-900 border-red-500/30 border-4' : 'bg-white border-skysoft-200 border'}`}>
                <div className="p-8 text-center transition-all duration-500">
                    {isDark ? (
                        <div className="animate-shake">
                            <AlertCircle className="mx-auto text-red-500 w-12 h-12 mb-4" />
                            <h4 className="text-red-500 font-bold text-2xl uppercase mb-2">Offre expirée dans 00:59 !</h4>
                            <p className="text-slate-400 mb-6 text-sm">34 personnes regardent cet article. Achetez maintenant ou perdez votre chance à jamais.</p>
                            <button className="w-full py-4 bg-red-600 text-white font-black uppercase text-xl rounded animate-pulse hover:bg-red-700">
                                ACHETER VITE !!!
                            </button>
                            <div className="mt-2 text-[10px] text-slate-600">Pas de remboursement possible.</div>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                             <CheckCircle2 className="mx-auto text-skysoft-400 w-12 h-12 mb-4" />
                             <h4 className="text-slate-700 font-serif font-bold text-2xl mb-2">Prenez votre temps</h4>
                             <p className="text-slate-500 mb-6 text-sm">Cette offre est valable jusqu'à la semaine prochaine. Réfléchissez-y calmement.</p>
                             <button className="w-full py-4 bg-skysoft-100 text-skysoft-600 font-bold rounded-xl hover:bg-skysoft-200 transition-colors">
                                Ajouter au panier (sans engagement)
                             </button>
                             <div className="mt-2 text-[10px] text-slate-400">Remboursement garanti 30 jours.</div>
                        </div>
                    )}
                </div>
            </div>
            <p className="text-center mt-4 text-xs font-mono text-slate-400">
                {isDark ? "Dark Pattern : Urgence artificielle & Culpabilité" : "Light Pattern : Transparence & Respect"}
            </p>
        </div>
    )
}

// 5. Time Well Spent Gauge
export const TimeWellSpentGauge: React.FC = () => {
    const [value, setValue] = useState(50);
    
    const getStatus = () => {
        if(value < 30) return { text: "Épuisé(e)", icon: <Battery className="text-red-400"/>, color: "text-red-400" };
        if(value > 70) return { text: "Ressourcé(e)", icon: <BatteryCharging className="text-skysoft-500"/>, color: "text-skysoft-500" };
        return { text: "Neutre", icon: <Battery className="text-slate-400"/>, color: "text-slate-400" };
    }

    const status = getStatus();

    return (
        <div className="bg-cream-100 rounded-3xl p-8 my-10 border border-white shadow-sm">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-6">Comment vous sentez-vous après cet écran ?</h4>
            
            <div className="relative h-4 bg-slate-200 rounded-full mb-8">
                <div 
                    className="absolute top-0 left-0 h-full rounded-full transition-all duration-300 bg-gradient-to-r from-red-300 via-cream-300 to-skysoft-400"
                    style={{ width: `${value}%` }}
                >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full shadow-md border-2 border-cream-100 scale-125"></div>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={value} 
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
            </div>

            <div className="flex items-center justify-center gap-3 animate-fade-in">
                {status.icon}
                <span className={`font-bold text-xl ${status.color}`}>{status.text}</span>
            </div>
            <p className="text-center text-xs text-slate-400 mt-2">Le succès d'une app ne devrait pas se mesurer au temps passé, mais à la qualité de ce temps.</p>
        </div>
    )
}
