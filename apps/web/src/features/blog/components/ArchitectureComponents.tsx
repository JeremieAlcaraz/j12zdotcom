import React, { useState } from 'react';
import { 
  Layers, Hammer, PenTool, Coffee, Layout, 
  Map, Archive, Key, Grid, CheckSquare, 
  ArrowRight, DollarSign, Database, Image as ImageIcon
} from 'lucide-react';

// 1. Foundation Bricks (Values Stacking)
export const FoundationBricks: React.FC = () => {
    const [stack, setStack] = useState<number[]>([]);
    const values = ["Liberté", "Créativité", "Douceur", "Impact"];

    const addBrick = () => {
        if (stack.length < 4) setStack([...stack, stack.length]);
    };

    return (
        <div className="my-12 flex flex-col items-center">
            <h4 className="font-serif font-bold text-slate-700 mb-6 flex items-center gap-2">
                <Hammer size={18} className="text-salmon-400"/> Les Fondations
            </h4>
            
            <div className="relative w-64 h-48 flex flex-col-reverse items-center justify-start border-b-4 border-slate-200">
                {stack.map((i) => (
                    <div 
                        key={i} 
                        className="w-full h-10 mb-1 rounded-md bg-gradient-to-r from-cream-100 to-white border border-slate-100 shadow-sm flex items-center justify-center font-bold text-slate-500 text-sm animate-bounce-short"
                        style={{ width: `${100 - i * 10}%` }}
                    >
                        {values[i]}
                    </div>
                ))}
                {stack.length === 0 && <span className="text-xs text-slate-300 mb-4">Cliquez pour bâtir</span>}
            </div>

            <button 
                onClick={addBrick}
                disabled={stack.length >= 4}
                className="mt-6 px-6 py-2 bg-slate-800 text-white rounded-full text-xs font-bold hover:bg-salmon-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Poser une pierre
            </button>
        </div>
    )
}

// 2. Service Menu Card (Restaurant Style)
export const ServiceMenuCard: React.FC = () => {
    return (
        <div className="bg-cream-50 p-8 rounded-none w-full max-w-sm mx-auto my-12 border border-cream-200 shadow-lg relative font-serif">
            <div className="absolute top-4 left-4 w-full h-full border border-slate-800 pointer-events-none -z-10 translate-x-2 translate-y-2"></div>
            
            <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
                <h3 className="text-2xl font-bold text-slate-800 uppercase tracking-widest">Le Menu</h3>
                <p className="text-xs text-slate-500 italic mt-1">Services & Offres</p>
            </div>

            <div className="space-y-6">
                <div>
                    <div className="flex justify-between items-baseline mb-1">
                        <h4 className="font-bold text-slate-700">L'Entrée (Gratuit)</h4>
                        <span className="text-sm font-bold text-salmon-400">0€</span>
                    </div>
                    <p className="text-xs text-slate-500 italic">Guide PDF "Organiser son Chaos" - Une mise en bouche légère.</p>
                </div>
                
                <div>
                    <div className="flex justify-between items-baseline mb-1">
                        <h4 className="font-bold text-slate-700">Le Plat (Signature)</h4>
                        <span className="text-sm font-bold text-salmon-400">297€</span>
                    </div>
                    <p className="text-xs text-slate-500 italic">Formation "Architecte Notion" - La structure complète pour votre business.</p>
                </div>

                <div>
                    <div className="flex justify-between items-baseline mb-1">
                        <h4 className="font-bold text-slate-700">Le Dessert (Bonus)</h4>
                        <span className="text-sm font-bold text-salmon-400">Inclus</span>
                    </div>
                    <p className="text-xs text-slate-500 italic">Accès Communauté & Templates mensuels.</p>
                </div>
            </div>

            <div className="mt-8 pt-4 border-t border-dotted border-slate-300 text-center">
                <button className="text-xs font-bold uppercase tracking-widest text-slate-800 hover:text-salmon-500 transition-colors">Réserver ma table</button>
            </div>
        </div>
    )
}

// 3. Blueprint Map (Notion Structure)
export const BlueprintMap: React.FC = () => {
    return (
        <div className="bg-[#0f2e4a] p-6 rounded-xl my-10 shadow-xl overflow-hidden relative group">
            {/* Grid Pattern */}
            <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>

            <div className="relative z-10 border-2 border-dashed border-white/30 rounded-lg p-4 h-64 flex flex-col items-center justify-center gap-4">
                <div className="text-white/50 text-[10px] font-mono absolute top-2 right-2">PLAN: NOTION-V2</div>
                
                {/* Structure Nodes */}
                <div className="flex flex-col items-center w-full">
                    <div className="px-4 py-2 border-2 border-white text-white font-mono text-sm rounded bg-[#0f2e4a] z-10">DASHBOARD</div>
                    <div className="h-8 w-0.5 bg-white"></div>
                    <div className="flex w-full justify-around px-4">
                        <div className="flex flex-col items-center">
                            <div className="h-4 w-0.5 bg-white"></div>
                            <div className="px-2 py-1 border border-white/70 text-white/90 text-xs rounded bg-[#0f2e4a]">Projets</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="h-4 w-0.5 bg-white"></div>
                            <div className="px-2 py-1 border border-white/70 text-white/90 text-xs rounded bg-[#0f2e4a]">Clients</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="h-4 w-0.5 bg-white"></div>
                            <div className="px-2 py-1 border border-white/70 text-white/90 text-xs rounded bg-[#0f2e4a]">Contenu</div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="absolute bottom-4 right-4">
                <Database className="text-white/20 w-12 h-12" />
            </div>
        </div>
    )
}

// 4. Toolbox Tray
export const ToolboxTray: React.FC = () => {
    return (
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm my-10">
            <h4 className="font-serif font-bold text-slate-700 mb-6 text-center">Ma Boîte à Outils</h4>
            <div className="grid grid-cols-3 gap-4">
                {[
                    { name: "Notion", icon: "N", color: "bg-slate-100 text-slate-600" },
                    { name: "Canva", icon: "C", color: "bg-skysoft-100 text-skysoft-600" },
                    { name: "Mail", icon: "M", color: "bg-salmon-100 text-salmon-500" },
                    { name: "Stripe", icon: "S", color: "bg-indigo-100 text-indigo-500" },
                    { name: "Zoom", icon: "Z", color: "bg-blue-100 text-blue-500" },
                    { name: "Cal", icon: "Cal", color: "bg-cream-200 text-slate-600" }
                ].map((tool, i) => (
                    <div key={i} className="aspect-square rounded-2xl border border-slate-50 flex flex-col items-center justify-center gap-2 hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer bg-white">
                        <div className={`w-8 h-8 rounded-lg ${tool.color} flex items-center justify-center font-bold font-serif`}>
                            {tool.icon}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{tool.name}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 5. Income Stream Fountain
export const IncomeStreamFountain: React.FC = () => {
    return (
        <div className="my-12 flex flex-col items-center">
            <div className="flex gap-8 mb-2">
                <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400">Coaching</span>
                    <div className="w-1 h-12 bg-salmon-300 rounded-full animate-pulse"></div>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400">Templates</span>
                    <div className="w-2 h-12 bg-skysoft-300 rounded-full animate-pulse delay-100"></div>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400">Affiliation</span>
                    <div className="w-0.5 h-12 bg-slate-300 rounded-full animate-pulse delay-200"></div>
                </div>
            </div>
            
            {/* Basin */}
            <div className="w-48 h-24 bg-gradient-to-b from-skysoft-50 to-white border-b-4 border-x-4 border-slate-100 rounded-b-full relative overflow-hidden flex items-end justify-center shadow-lg">
                <div className="absolute top-4 w-full h-full bg-skysoft-100/50 animate-wave"></div>
                <div className="relative z-10 mb-4 flex flex-col items-center">
                    <DollarSign className="text-skysoft-500 mb-1" size={24} />
                    <span className="text-xs font-bold text-slate-600">Revenu Global</span>
                </div>
            </div>
        </div>
    )
}

// 6. Client Path Game
export const ClientPathGame: React.FC = () => {
    return (
        <div className="my-12 relative h-64 w-full max-w-md mx-auto">
            {/* Winding Path SVG */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 200" fill="none">
                <path d="M20,180 C80,180 80,100 150,100 C220,100 220,20 280,20" stroke="#E2E8F0" strokeWidth="4" strokeDasharray="8 8" />
            </svg>

            {/* Steps */}
            <div className="absolute bottom-0 left-0 bg-white p-2 rounded-xl shadow-md border border-slate-100 flex flex-col items-center w-24">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-1"><Map size={14}/></div>
                <span className="text-[10px] font-bold text-slate-600">Découverte</span>
            </div>

            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded-xl shadow-md border border-slate-100 flex flex-col items-center w-24">
                <div className="w-8 h-8 rounded-full bg-skysoft-100 text-skysoft-500 flex items-center justify-center mb-1"><Coffee size={14}/></div>
                <span className="text-[10px] font-bold text-slate-600">Confiance</span>
            </div>

            <div className="absolute top-0 right-0 bg-white p-2 rounded-xl shadow-md border border-salmon-200 flex flex-col items-center w-24">
                <div className="w-8 h-8 rounded-full bg-salmon-100 text-salmon-500 flex items-center justify-center mb-1"><Key size={14}/></div>
                <span className="text-[10px] font-bold text-slate-600">Transformation</span>
            </div>
        </div>
    )
}

// 7. Archive Drawer
export const ArchiveDrawer: React.FC = () => {
    const [open, setOpen] = useState(false);

    return (
        <div className="bg-slate-50 rounded-2xl p-6 my-10 border border-slate-200 w-full max-w-sm mx-auto">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Archive size={18}/> Contenu Evergreen</h4>
            
            <div className="relative">
                <div 
                    onClick={() => setOpen(!open)}
                    className="h-12 bg-white rounded-lg border border-slate-200 shadow-sm flex items-center justify-between px-4 cursor-pointer relative z-20 hover:border-salmon-200 transition-colors"
                >
                    <span className="text-sm font-medium text-slate-600">Tiroir à Idées</span>
                    <div className="w-8 h-1 bg-slate-200 rounded-full"></div>
                </div>

                <div className={`bg-white/80 mx-2 border-x border-b border-slate-100 rounded-b-lg transition-all duration-500 ease-in-out overflow-hidden ${open ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <div className="w-2 h-2 bg-salmon-300 rounded-full"></div>
                            Article : Le Minimalisme (2022)
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <div className="w-2 h-2 bg-skysoft-300 rounded-full"></div>
                            Podcast : Slow Life (2023)
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <div className="w-2 h-2 bg-cream-300 rounded-full"></div>
                            Post : Organisation (2021)
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 8. Mood Board Collage
export const MoodBoardCollage: React.FC = () => {
    return (
        <div className="relative h-64 my-12 w-full max-w-md mx-auto">
            <div className="absolute top-0 left-4 w-32 h-40 bg-white p-2 shadow-lg transform -rotate-6 z-10 transition-transform hover:scale-110 hover:z-20 duration-300">
                <img src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=200&q=80" className="w-full h-32 object-cover mb-2" />
                <div className="h-2 w-full bg-slate-100 rounded-full"></div>
            </div>
            <div className="absolute top-8 left-28 w-32 h-40 bg-white p-2 shadow-lg transform rotate-3 z-10 transition-transform hover:scale-110 hover:z-20 duration-300">
                <img src="https://images.unsplash.com/photo-1507643179173-442f8c56faed?auto=format&fit=crop&w=200&q=80" className="w-full h-32 object-cover mb-2" />
                <div className="h-2 w-full bg-slate-100 rounded-full"></div>
            </div>
            <div className="absolute top-4 right-8 w-32 h-40 bg-white p-2 shadow-lg transform -rotate-3 z-0 transition-transform hover:scale-110 hover:z-20 duration-300">
                <img src="https://images.unsplash.com/photo-1517816428104-797678c7cf0c?auto=format&fit=crop&w=200&q=80" className="w-full h-32 object-cover mb-2" />
                <div className="h-2 w-full bg-slate-100 rounded-full"></div>
            </div>
            <div className="absolute -bottom-6 right-0 text-right">
                <h4 className="font-serif font-bold text-slate-800 text-xl">L'Âme de la Maison</h4>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Inspiration Visuelle</p>
            </div>
        </div>
    )
}

// 9. Maintenance Log
export const MaintenanceLog: React.FC = () => {
    const [tasks, setTasks] = useState([
        { id: 1, text: "CEO Day (Finance)", done: true },
        { id: 2, text: "Nettoyage Notion", done: false },
        { id: 3, text: "Répondre aux avis", done: false }
    ]);

    const toggle = (id: number) => {
        setTasks(tasks.map(t => t.id === id ? {...t, done: !t.done} : t));
    }

    return (
        <div className="bg-white border-2 border-slate-800 rounded-xl p-6 my-10 relative shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]">
            <div className="absolute -top-3 left-6 bg-white px-2 font-bold text-slate-800 text-sm">MAINTENANCE</div>
            <div className="space-y-3 mt-2">
                {tasks.map(t => (
                    <div key={t.id} onClick={() => toggle(t.id)} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 border-2 border-slate-400 rounded flex items-center justify-center ${t.done ? 'bg-slate-800 border-slate-800 text-white' : 'group-hover:border-salmon-400'}`}>
                            {t.done && <CheckSquare size={12} />}
                        </div>
                        <span className={`text-sm ${t.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{t.text}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 10. Key Ring Access
export const KeyRingAccess: React.FC = () => {
    return (
        <div className="flex justify-center gap-4 my-12">
            <div className="w-16 h-16 rounded-full border-4 border-slate-200 flex items-center justify-center relative -mr-6 z-0"></div>
            
            <div className="flex gap-2 z-10">
                <div className="w-10 h-20 bg-salmon-300 rounded-full flex flex-col items-center justify-end pb-2 shadow-md hover:-translate-y-2 transition-transform cursor-pointer">
                    <div className="w-3 h-3 bg-white rounded-full mb-auto mt-2"></div>
                    <Key size={16} className="text-white"/>
                </div>
                <div className="w-10 h-20 bg-skysoft-300 rounded-full flex flex-col items-center justify-end pb-2 shadow-md hover:-translate-y-2 transition-transform cursor-pointer delay-75">
                    <div className="w-3 h-3 bg-white rounded-full mb-auto mt-2"></div>
                    <Layout size={16} className="text-white"/>
                </div>
                <div className="w-10 h-20 bg-slate-700 rounded-full flex flex-col items-center justify-end pb-2 shadow-md hover:-translate-y-2 transition-transform cursor-pointer delay-150">
                    <div className="w-3 h-3 bg-white rounded-full mb-auto mt-2"></div>
                    <Grid size={16} className="text-white"/>
                </div>
            </div>
        </div>
    )
}
