import React, { useState } from 'react';
import { 
  Play, Download, Check, Star, Headphones, 
  BookOpen, Video, Users, ArrowRight, Clock,
  Calendar, Sun, Moon, Battery
} from 'lucide-react';

// 1. Daily Energy Flow: Scheduling based on energy levels instead of time
export const DailyEnergyFlow: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm my-10">
        <div className="flex items-center justify-between mb-6">
            <h4 className="font-serif font-bold text-slate-700">Flux d'Énergie Circadien</h4>
            <div className="flex gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                <span className="flex items-center gap-1"><Sun size={12}/> Journée Idéale</span>
            </div>
        </div>
        
        <div className="space-y-4">
            {/* Morning: Deep Work */}
            <div className="flex gap-4 items-stretch group">
                <div className="w-16 text-right text-xs text-slate-400 pt-2 font-mono">09:00</div>
                <div className="w-1 rounded-full bg-gradient-to-b from-salmon-200 to-salmon-400 relative">
                     <div className="absolute top-0 -left-[5px] w-3 h-3 bg-salmon-400 rounded-full border-2 border-white shadow-sm"></div>
                </div>
                <div className="flex-1 bg-salmon-50 p-4 rounded-xl border border-salmon-100 transition-all group-hover:shadow-md group-hover:-translate-y-1">
                    <div className="flex justify-between items-start">
                        <span className="font-bold text-salmon-600 text-sm uppercase tracking-wide mb-1 block">Deep Work</span>
                        <Battery className="text-salmon-400 w-4 h-4" />
                    </div>
                    <p className="text-slate-600 text-sm">Création de contenu, écriture, tâches complexes.</p>
                </div>
            </div>

            {/* Mid-day: Admin/Calls */}
            <div className="flex gap-4 items-stretch group">
                <div className="w-16 text-right text-xs text-slate-400 pt-2 font-mono">14:00</div>
                <div className="w-1 rounded-full bg-gradient-to-b from-salmon-400 to-skysoft-300 relative"></div>
                <div className="flex-1 bg-skysoft-50 p-4 rounded-xl border border-skysoft-100 transition-all group-hover:shadow-md group-hover:-translate-y-1">
                     <div className="flex justify-between items-start">
                        <span className="font-bold text-skysoft-600 text-sm uppercase tracking-wide mb-1 block">Soft Work</span>
                         <Battery className="text-skysoft-400 w-4 h-4 opacity-70" />
                    </div>
                    <p className="text-slate-600 text-sm">Réponses emails, appels coaching, organisation.</p>
                </div>
            </div>

             {/* Evening: Review */}
             <div className="flex gap-4 items-stretch group">
                <div className="w-16 text-right text-xs text-slate-400 pt-2 font-mono">17:00</div>
                <div className="w-1 rounded-full bg-gradient-to-b from-skysoft-300 to-slate-200 relative">
                    <div className="absolute bottom-0 -left-[5px] w-3 h-3 bg-slate-300 rounded-full border-2 border-white shadow-sm"></div>
                </div>
                <div className="flex-1 bg-cream-50 p-4 rounded-xl border border-cream-100 transition-all group-hover:shadow-md group-hover:-translate-y-1">
                     <div className="flex justify-between items-start">
                        <span className="font-bold text-slate-500 text-sm uppercase tracking-wide mb-1 block">Slow Down</span>
                         <Battery className="text-slate-400 w-4 h-4 opacity-40" />
                    </div>
                    <p className="text-slate-600 text-sm">Journaling, planification du lendemain, lecture.</p>
                </div>
            </div>
        </div>
    </div>
  );
};

// 2. Course Module Path: Visualizing learning steps
export const CourseModulePath: React.FC = () => {
    return (
        <div className="my-12">
            <div className="bg-slate-800 text-white rounded-t-3xl p-8 pb-12">
                <h3 className="font-serif text-2xl font-bold">Formation : Organisation Zen</h3>
                <p className="text-slate-400 text-sm mt-2">Progression du module 2/8</p>
                <div className="w-full bg-slate-700 h-1 mt-4 rounded-full overflow-hidden">
                    <div className="w-[35%] bg-salmon-400 h-full"></div>
                </div>
            </div>
            
            <div className="bg-white rounded-b-3xl border-x border-b border-slate-100 shadow-sm p-6 -mt-6 relative z-10 mx-4">
                <div className="space-y-6">
                    {/* Item 1 - Done */}
                    <div className="flex gap-4 items-center opacity-50">
                        <div className="w-10 h-10 rounded-full bg-skysoft-100 flex items-center justify-center text-skysoft-500">
                            <Check size={20} />
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-slate-700 line-through">Mindset Minimaliste</h5>
                            <span className="text-xs text-slate-400 flex items-center gap-1"><Video size={12}/> 12 min</span>
                        </div>
                    </div>

                     {/* Item 2 - Active */}
                     <div className="flex gap-4 items-center p-4 bg-cream-50 rounded-2xl border border-cream-200">
                        <div className="w-10 h-10 rounded-full bg-salmon-400 flex items-center justify-center text-white shadow-lg shadow-salmon-200">
                            <Play size={16} fill="currentColor" />
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-slate-800">La Méthode des 3 Tâches</h5>
                            <span className="text-xs text-salmon-500 font-bold flex items-center gap-1 mt-1"><BookOpen size={12}/> En cours</span>
                        </div>
                        <button className="px-3 py-1 bg-white rounded-lg text-xs font-bold text-slate-600 shadow-sm border border-slate-100 hover:text-salmon-500">Reprendre</button>
                    </div>

                     {/* Item 3 - Locked */}
                     <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
                            <span className="font-mono text-sm">03</span>
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-slate-400">Atelier : Construire son 2ème Cerveau</h5>
                            <span className="text-xs text-slate-300 flex items-center gap-1"><Users size={12}/> Workshop</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 3. Digital Asset Showcase: For shop products (Notion/PDF)
export const DigitalAssetShowcase: React.FC = () => {
    return (
        <div className="relative group my-16 cursor-pointer">
            {/* Background Blob */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-gradient-to-br from-skysoft-100 to-salmon-100 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
            
            {/* Main Card */}
            <div className="relative z-10 flex flex-col md:flex-row items-center bg-white/60 backdrop-blur-xl border border-white rounded-3xl p-6 md:p-8 shadow-xl transition-transform duration-500 group-hover:-translate-y-1">
                
                {/* 3D Image Effect container */}
                <div className="w-full md:w-1/2 aspect-[4/3] relative perspective-1000 mb-6 md:mb-0 md:mr-8">
                    <div className="absolute inset-0 bg-slate-900 rounded-xl transform rotate-y-12 rotate-x-6 scale-90 translate-x-4 translate-y-4 opacity-10 blur-sm transition-all duration-500 group-hover:translate-x-6 group-hover:translate-y-6"></div>
                    <img 
                        src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&w=600&q=80" 
                        alt="Digital Planner" 
                        className="relative w-full h-full object-cover rounded-xl shadow-lg transform transition-transform duration-500 group-hover:rotate-y-6 group-hover:rotate-x-3 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur text-slate-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                        <Star size={10} className="fill-yellow-400 text-yellow-400" /> 4.9/5
                    </div>
                </div>

                <div className="flex-1 text-center md:text-left">
                    <div className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Template Notion</div>
                    <h3 className="text-2xl font-serif font-bold text-slate-800 mb-3">Le Planner "Vision Douce"</h3>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                        Un système complet pour organiser votre vie sans vous épuiser. Inclut un journal de gratitude et un tracker d'habitudes.
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-4">
                        <span className="text-2xl font-bold text-slate-800">29€</span>
                        <button className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-salmon-400 transition-colors shadow-lg shadow-slate-300/50">
                            <Download size={16} />
                            Obtenir maintenant
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 4. Podcast Mini Player: Asset integration
export const PodcastMiniPlayer: React.FC = () => {
    return (
        <div className="bg-slate-900 text-white rounded-2xl p-4 my-8 flex items-center gap-4 shadow-xl shadow-slate-200">
            <div className="w-16 h-16 bg-gradient-to-br from-salmon-400 to-purple-500 rounded-xl flex-shrink-0 flex items-center justify-center relative overflow-hidden group cursor-pointer">
                <img src="https://images.unsplash.com/photo-1478737270239-2f02b77ac618?auto=format&fit=crop&w=150&q=80" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                <Play className="relative z-10 w-8 h-8 fill-white" />
            </div>
            
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <Headphones size={12} className="text-salmon-300"/>
                    <span className="text-[10px] uppercase tracking-widest text-slate-400">Épisode 42</span>
                </div>
                <h5 className="font-bold text-sm truncate">L'art de ne rien faire (sans culpabiliser)</h5>
                
                {/* Fake Waveform */}
                <div className="flex gap-1 mt-3 items-end h-4 opacity-50">
                    {[3, 8, 5, 10, 6, 12, 4, 8, 15, 6, 4, 8, 3].map((h, i) => (
                        <div key={i} className="w-1 bg-white rounded-full" style={{height: `${h}0%`}}></div>
                    ))}
                    <div className="flex-1 h-[1px] bg-slate-700 self-center ml-2"></div>
                    <span className="text-[10px] text-slate-400 ml-2">14:20</span>
                </div>
            </div>
        </div>
    )
}

// 5. Gentle Pricing Card (Coaching)
export const GentlePricingCard: React.FC = () => {
    return (
        <div className="bg-cream-50 rounded-[2rem] p-8 border border-cream-200 my-12 text-center relative overflow-hidden group hover:border-salmon-200 transition-colors duration-500">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-skysoft-300 to-salmon-300"></div>
            
            <h4 className="font-serif text-xl text-slate-600 mb-2">Accompagnement</h4>
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Bloom</h2>
            
            <p className="text-slate-500 text-sm mb-8 max-w-xs mx-auto">
                Pour les créatifs qui veulent structurer leur chaos sans éteindre leur étincelle.
            </p>

            <div className="space-y-4 text-left max-w-xs mx-auto mb-8">
                <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-white border border-salmon-200 text-salmon-400 flex items-center justify-center flex-shrink-0 mt-0.5"><Check size={12}/></div>
                    <span className="text-sm text-slate-600">2 sessions de 60min par mois</span>
                </div>
                <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-white border border-salmon-200 text-salmon-400 flex items-center justify-center flex-shrink-0 mt-0.5"><Check size={12}/></div>
                    <span className="text-sm text-slate-600">Accès à la bibliothèque Notion</span>
                </div>
                <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-white border border-salmon-200 text-salmon-400 flex items-center justify-center flex-shrink-0 mt-0.5"><Check size={12}/></div>
                    <span className="text-sm text-slate-600">Support WhatsApp (réponse sous 24h)</span>
                </div>
            </div>

            <button className="w-full py-4 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 shadow-sm hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all duration-300 flex items-center justify-center gap-2">
                Postuler pour une place
                <ArrowRight size={16} />
            </button>
            
            <p className="mt-4 text-[10px] text-slate-400 uppercase tracking-widest">3 places disponibles en Décembre</p>
        </div>
    )
}
