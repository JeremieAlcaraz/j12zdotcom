import React, { useState } from 'react';
import { 
  Package, Calendar, Music, Heart, Download, 
  Sparkles, Users, CheckCircle, ArrowRight, Play, 
  Pause, FileText, Layout, Coffee, Star
} from 'lucide-react';

// 1. Zen Bundle Card (Shop)
export const ZenBundleCard: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-salmon-50/50 my-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 bg-salmon-100 text-salmon-600 text-xs font-bold px-4 py-2 rounded-bl-2xl">
            Coffret Intégral
        </div>
        <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="w-full md:w-1/3 aspect-square bg-cream-100 rounded-2xl relative flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-gradient-to-br from-salmon-50 to-skysoft-50 opacity-50 rounded-2xl"></div>
                <Package size={64} className="text-slate-300 relative z-10" />
                {/* Floating items */}
                <div className="absolute top-4 right-4 bg-white p-2 rounded-lg shadow-sm text-xs font-bold text-slate-500 transform rotate-6">Ebook</div>
                <div className="absolute bottom-4 left-4 bg-white p-2 rounded-lg shadow-sm text-xs font-bold text-slate-500 transform -rotate-3">Notion</div>
            </div>
            <div className="flex-1">
                <h3 className="font-serif text-2xl font-bold text-slate-800 mb-2">Le Pack "Slow Business"</h3>
                <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                    Tout ce dont vous avez besoin pour organiser votre activité sans vous épuiser. Une approche holistique de l'entrepreneuriat.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                    <span className="px-3 py-1 bg-skysoft-50 text-skysoft-600 rounded-lg text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Template Notion</span>
                    <span className="px-3 py-1 bg-skysoft-50 text-skysoft-600 rounded-lg text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Workbook PDF</span>
                    <span className="px-3 py-1 bg-skysoft-50 text-skysoft-600 rounded-lg text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Audio Focus</span>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-xs text-slate-400 line-through">Valeur : 97€</span>
                        <span className="text-xl font-bold text-salmon-500">49€ <span className="text-xs font-normal text-slate-400">/ offre douceur</span></span>
                    </div>
                    <button className="px-6 py-3 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-salmon-400 transition-colors shadow-lg shadow-slate-200">
                        S'offrir ce cadeau
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

// 2. Serenity Booking (Coaching)
export const SerenityBooking: React.FC = () => {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
    const [selected, setSelected] = useState<number | null>(null);

    return (
        <div className="bg-cream-50 rounded-3xl p-8 my-10 border border-cream-200">
            <div className="text-center mb-6">
                <h4 className="font-serif text-xl text-slate-700 font-bold flex items-center justify-center gap-2">
                    <Calendar className="text-salmon-300" size={20}/>
                    Réserver un moment
                </h4>
                <p className="text-xs text-slate-400 mt-1">Choisissez un créneau où vous vous sentez disponible.</p>
            </div>
            
            <div className="grid grid-cols-5 gap-2 mb-6">
                {days.map((d, i) => (
                    <div key={i} className="text-center">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block mb-2">{d}</span>
                        <div className="space-y-2">
                            <button 
                                onClick={() => setSelected(i*10+1)}
                                className={`w-full py-2 rounded-lg text-xs font-bold transition-all border ${selected === i*10+1 ? 'bg-salmon-400 border-salmon-400 text-white shadow-md' : 'bg-white border-slate-100 text-slate-500 hover:border-salmon-200'}`}
                            >
                                10:00
                            </button>
                            {i % 2 === 0 && (
                                <button 
                                    onClick={() => setSelected(i*10+2)}
                                    className={`w-full py-2 rounded-lg text-xs font-bold transition-all border ${selected === i*10+2 ? 'bg-salmon-400 border-salmon-400 text-white shadow-md' : 'bg-white border-slate-100 text-slate-500 hover:border-salmon-200'}`}
                                >
                                    14:30
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="text-center">
                <button className={`px-8 py-3 rounded-xl font-bold transition-all ${selected ? 'bg-slate-800 text-white shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
                    Confirmer la séance
                </button>
            </div>
        </div>
    )
}

// 3. Focus Playlist (Music/Podcast Asset)
export const FocusPlaylist: React.FC = () => {
    const [playing, setPlaying] = useState<number | null>(null);
    const tracks = [
        { id: 1, title: "Pluie d'été & Piano", duration: "25:00" },
        { id: 2, title: "Bruit blanc doux", duration: "45:00" },
        { id: 3, title: "Fréquence 432Hz", duration: "60:00" },
    ];

    return (
        <div className="bg-slate-900 text-cream-50 rounded-3xl p-6 my-10 shadow-2xl shadow-slate-200">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
                        <Music className="text-skysoft-300" size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm">Focus Flow</h4>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest">Ambiance Sonore</span>
                    </div>
                </div>
                <div className="flex gap-1">
                    <span className="w-1 h-4 bg-skysoft-400 rounded-full animate-pulse"></span>
                    <span className="w-1 h-6 bg-salmon-400 rounded-full animate-pulse delay-75"></span>
                    <span className="w-1 h-3 bg-skysoft-300 rounded-full animate-pulse delay-150"></span>
                </div>
            </div>
            
            <div className="space-y-3">
                {tracks.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 transition-colors group cursor-pointer" onClick={() => setPlaying(playing === t.id ? null : t.id)}>
                        <div className="flex items-center gap-3">
                            <button className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${playing === t.id ? 'bg-salmon-400 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'}`}>
                                {playing === t.id ? <Pause size={12} fill="currentColor"/> : <Play size={12} fill="currentColor"/>}
                            </button>
                            <span className={`text-sm ${playing === t.id ? 'text-salmon-300 font-bold' : 'text-slate-300'}`}>{t.title}</span>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">{t.duration}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 4. Kindness Wall (Social Proof)
export const KindnessWall: React.FC = () => {
    return (
        <div className="my-12">
            <h4 className="text-center font-serif text-slate-700 font-bold text-xl mb-8">Mots Doux</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-salmon-50 p-6 rounded-2xl rounded-tr-[3rem] shadow-sm transform rotate-1 transition-transform hover:rotate-0 hover:z-10">
                    <p className="font-serif italic text-slate-600 mb-4">"J'ai enfin arrêté de culpabiliser de ne pas travailler 10h par jour. Ce programme a changé ma vie."</p>
                    <div className="flex items-center gap-2">
                         <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-salmon-400 text-xs">C</div>
                         <span className="text-xs font-bold text-salmon-400 uppercase">Chloé, Illustratrice</span>
                    </div>
                </div>
                <div className="bg-skysoft-50 p-6 rounded-2xl rounded-bl-[3rem] shadow-sm transform -rotate-1 transition-transform hover:rotate-0 hover:z-10">
                    <p className="font-serif italic text-slate-600 mb-4">"Les templates Notion sont d'une beauté ! Ça me donne envie de m'organiser chaque matin."</p>
                    <div className="flex items-center gap-2">
                         <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-skysoft-500 text-xs">M</div>
                         <span className="text-xs font-bold text-skysoft-500 uppercase">Marc, Architecte</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 5. Freebie Magnet (Lead Gen)
export const FreebieMagnet: React.FC = () => {
    return (
        <div className="relative bg-white border-2 border-dashed border-salmon-200 rounded-3xl p-8 my-10 text-center overflow-hidden group">
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-salmon-100 rounded-full opacity-50 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            
            <div className="relative z-10">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-lg mx-auto mb-4 flex items-center justify-center text-salmon-400 transform rotate-12 group-hover:rotate-0 transition-transform duration-300">
                    <Download size={32} />
                </div>
                <h3 className="font-serif text-2xl font-bold text-slate-800 mb-2">Le "Soft Planner" Hebdomadaire</h3>
                <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">
                    Un outil gratuit pour planifier votre semaine en fonction de votre énergie, pas seulement de vos deadlines.
                </p>
                <div className="flex max-w-sm mx-auto bg-slate-50 p-1 rounded-xl">
                    <input type="email" placeholder="Votre email doux" className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 outline-none text-slate-600 placeholder-slate-400" />
                    <button className="px-4 py-2 bg-salmon-400 text-white rounded-lg text-xs font-bold hover:bg-salmon-500 transition-colors">
                        Recevoir
                    </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-3 flex items-center justify-center gap-1">
                    <Heart size={10} className="fill-salmon-200 text-salmon-200"/> Déjà téléchargé 2500+ fois
                </p>
            </div>
        </div>
    )
}

// 6. Intention Input (Interactive Tool)
export const IntentionInput: React.FC = () => {
    const [intention, setIntention] = useState("");
    const [set, setSet] = useState(false);

    return (
        <div className="bg-skysoft-50 rounded-2xl p-6 my-8 text-center border border-skysoft-100">
            {!set ? (
                <>
                    <h4 className="font-bold text-skysoft-700 mb-4 flex items-center justify-center gap-2"><Sparkles size={16}/> Quelle est votre intention aujourd'hui ?</h4>
                    <input 
                        type="text" 
                        value={intention}
                        onChange={(e) => setIntention(e.target.value)}
                        placeholder="Ex: Avancer avec fluidité..."
                        className="w-full bg-white border-none rounded-xl p-3 text-center text-slate-600 shadow-sm focus:ring-2 focus:ring-skysoft-200 outline-none mb-3 placeholder-slate-300"
                    />
                    {intention && (
                        <button onClick={() => setSet(true)} className="text-xs font-bold text-skysoft-600 uppercase tracking-widest hover:text-skysoft-800 animate-fade-in">
                            Ancrer cette intention
                        </button>
                    )}
                </>
            ) : (
                <div className="animate-fade-in">
                    <p className="text-xs text-skysoft-500 uppercase tracking-widest mb-2">Votre intention du jour</p>
                    <p className="font-serif text-2xl text-skysoft-700 italic">"{intention}"</p>
                    <button onClick={() => {setSet(false); setIntention("")}} className="mt-4 text-[10px] text-slate-400 underline">Changer</button>
                </div>
            )}
        </div>
    )
}

// 7. Workshop Circle (Community/Coaching)
export const WorkshopCircle: React.FC = () => {
    return (
        <div className="my-10 text-center">
             <div className="relative w-48 h-48 mx-auto mb-6">
                <div className="absolute inset-0 border-2 border-dashed border-slate-200 rounded-full animate-[spin_60s_linear_infinite]"></div>
                {/* Center */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-salmon-100 to-white rounded-full flex items-center justify-center shadow-md border border-white z-10">
                        <Users className="text-salmon-400" size={32} />
                    </div>
                </div>
                {/* Satellites */}
                {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                    <div 
                        key={i}
                        className="absolute w-10 h-10 bg-white rounded-full border-2 border-white shadow-sm overflow-hidden"
                        style={{
                            top: '50%',
                            left: '50%',
                            transform: `translate(-50%, -50%) rotate(${deg}deg) translate(6rem) rotate(-${deg}deg)`
                        }}
                    >
                        <img src={`https://picsum.photos/50/50?random=${i+50}`} className="w-full h-full object-cover opacity-80" />
                    </div>
                ))}
             </div>
             <h4 className="font-bold text-slate-700 text-lg">Le Cercle des Créatrices</h4>
             <p className="text-sm text-slate-500">Un coaching de groupe intimiste (max 6 pers.)</p>
             <button className="mt-4 text-xs font-bold text-salmon-500 border-b border-salmon-200 pb-0.5 hover:text-salmon-600">Rejoindre la liste d'attente</button>
        </div>
    )
}

// 8. Task Bloom (Productivity/Gamification)
export const TaskBloom: React.FC = () => {
    const [tasks, setTasks] = useState([
        { id: 1, text: "Répondre à 3 emails", done: true },
        { id: 2, text: "Écrire l'intro", done: false },
        { id: 3, text: "Pause thé", done: false }
    ]);

    const toggle = (id: number) => {
        setTasks(tasks.map(t => t.id === id ? {...t, done: !t.done} : t));
    };

    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm my-10">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Coffee size={18} className="text-slate-400"/> Bloom List
            </h4>
            <div className="space-y-3">
                {tasks.map(t => (
                    <div key={t.id} onClick={() => toggle(t.id)} className="flex items-center gap-4 cursor-pointer group">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${t.done ? 'bg-salmon-400 border-salmon-400 text-white rotate-0' : 'border-slate-200 text-transparent -rotate-90'}`}>
                            {t.done ? <Sparkles size={16} /> : <div className="w-2 h-2 rounded-full bg-slate-200"></div>}
                        </div>
                        <span className={`text-sm transition-all duration-300 ${t.done ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{t.text}</span>
                        {t.done && <span className="ml-auto text-xs text-salmon-400 font-bold animate-fade-in">+ Énergie</span>}
                    </div>
                ))}
            </div>
            <p className="mt-6 text-center text-[10px] text-slate-300 uppercase tracking-widest">Faites fleurir votre journée</p>
        </div>
    )
}

// 9. Template Gallery (Shop Showcase Horizontal)
export const TemplateGallery: React.FC = () => {
    return (
        <div className="my-12">
            <div className="flex items-center justify-between mb-4 px-2">
                <h4 className="font-bold text-slate-700">Nos Templates</h4>
                <a href="#" className="text-xs font-bold text-skysoft-500 flex items-center gap-1">Voir tout <ArrowRight size={12}/></a>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                {[1, 2, 3].map(i => (
                    <div key={i} className="min-w-[200px] bg-white rounded-2xl p-3 border border-slate-100 shadow-sm hover:shadow-md transition-shadow snap-start">
                        <div className="aspect-[4/5] bg-slate-100 rounded-xl mb-3 overflow-hidden relative">
                             <img src={`https://images.unsplash.com/photo-1606787620651-3f8e15e87927?auto=format&fit=crop&w=300&q=80&random=${i}`} className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity" />
                             <div className="absolute top-2 left-2 bg-white/90 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-600">Notion</div>
                        </div>
                        <h5 className="font-bold text-sm text-slate-700 truncate">Système d'Organisation {2023+i}</h5>
                        <p className="text-xs text-slate-400 mb-2">Vie Pro & Perso</p>
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-skysoft-500 text-sm">29€</span>
                            <button className="w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center text-white"><ArrowRight size={12}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 10. Resource Library (Assets/Downloads)
export const ResourceLibrary: React.FC = () => {
    const resources = [
        { type: 'pdf', title: "Guide du Slowpreneur", size: "2.4 MB" },
        { type: 'audio', title: "Méditation Business", size: "12 min" },
        { type: 'template', title: "Checklist Lancement", size: "Notion" }
    ];

    return (
        <div className="bg-white rounded-3xl p-8 border border-slate-100 my-10">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Layout size={20} className="text-salmon-300"/> Bibliothèque
            </h4>
            <div className="space-y-4">
                {resources.map((r, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-cream-50 transition-colors border border-transparent hover:border-cream-100 cursor-pointer group">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-110 ${r.type === 'pdf' ? 'bg-salmon-300' : r.type === 'audio' ? 'bg-skysoft-400' : 'bg-slate-700'}`}>
                            {r.type === 'pdf' ? <FileText size={18}/> : r.type === 'audio' ? <Music size={18}/> : <Layout size={18}/>}
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-slate-700 text-sm">{r.title}</h5>
                            <span className="text-xs text-slate-400 uppercase tracking-wide">{r.type} • {r.size}</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-salmon-400 group-hover:border-salmon-200 transition-all">
                            <Download size={14} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
