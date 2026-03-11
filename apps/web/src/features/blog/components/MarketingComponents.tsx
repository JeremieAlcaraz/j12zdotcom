import React, { useState } from 'react';
import { 
  Feather, Heart, Eye, EyeOff, TrendingUp, 
  Mail, MessageCircle, User, Share2, Star,
  ShieldCheck, Gift, Coffee, Mic, Sparkles
} from 'lucide-react';

// 1. Brand Archetype Selector
export const BrandArchetypeSelector: React.FC = () => {
    const [selected, setSelected] = useState<string | null>(null);
    const archetypes = [
        { id: 'sage', title: "La Guide", icon: "🦉", desc: "Sagesse & Clarté" },
        { id: 'creator', title: "L'Artiste", icon: "🎨", desc: "Expression & Beauté" },
        { id: 'care', title: "L'Amie", icon: "🌿", desc: "Soutien & Douceur" },
    ];

    return (
        <div className="my-10">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-6">Quelle est votre énergie ?</h4>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
                {archetypes.map((a) => (
                    <div 
                        key={a.id}
                        onClick={() => setSelected(a.id)}
                        className={`flex-1 p-6 rounded-2xl border transition-all duration-300 cursor-pointer text-center group ${selected === a.id ? 'bg-salmon-50 border-salmon-300 shadow-md transform -translate-y-1' : 'bg-white border-slate-100 hover:border-salmon-200'}`}
                    >
                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{a.icon}</div>
                        <h5 className={`font-bold mb-1 ${selected === a.id ? 'text-salmon-500' : 'text-slate-700'}`}>{a.title}</h5>
                        <p className="text-xs text-slate-400">{a.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 2. Content Cooker (Batching)
export const ContentCooker: React.FC = () => {
    const [ingredients, setIngredients] = useState<string[]>([]);
    
    const add = (item: string) => {
        if (ingredients.length < 5) setIngredients([...ingredients, item]);
    };

    return (
        <div className="bg-cream-100 rounded-3xl p-8 my-10 border border-white shadow-sm text-center">
            <h4 className="font-bold text-slate-700 mb-6 flex items-center justify-center gap-2"><Coffee size={18}/> Cuisine de Contenu</h4>
            
            <div className="flex justify-center gap-2 mb-8">
                <button onClick={() => add("Emotion")} className="px-3 py-1 bg-white rounded-full text-xs font-bold text-salmon-400 border border-salmon-100 hover:bg-salmon-50">+ Émotion</button>
                <button onClick={() => add("Valeur")} className="px-3 py-1 bg-white rounded-full text-xs font-bold text-skysoft-500 border border-skysoft-100 hover:bg-skysoft-50">+ Valeur</button>
                <button onClick={() => add("Story")} className="px-3 py-1 bg-white rounded-full text-xs font-bold text-slate-500 border border-slate-200 hover:bg-slate-50">+ Histoire</button>
            </div>

            <div className="relative w-40 h-32 mx-auto bg-white rounded-b-[3rem] rounded-t-xl border-4 border-slate-200 flex items-end justify-center overflow-hidden">
                <div className="absolute top-0 w-full h-full flex flex-wrap content-end justify-center gap-1 p-4">
                    {ingredients.map((ing, i) => (
                        <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-salmon-200 to-skysoft-200 animate-bounce text-[8px] flex items-center justify-center text-slate-600 font-bold shadow-sm">
                            {ing[0]}
                        </div>
                    ))}
                </div>
                {/* Steam */}
                {ingredients.length > 0 && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-2">
                        <div className="w-1 h-8 bg-slate-300/50 rounded-full animate-ping"></div>
                        <div className="w-1 h-6 bg-slate-300/50 rounded-full animate-ping delay-150"></div>
                    </div>
                )}
            </div>
            <p className="mt-4 text-xs text-slate-400">Laissez mijoter vos idées.</p>
        </div>
    )
}

// 3. Vanity Metric Shield
export const VanityMetricShield: React.FC = () => {
    const [hidden, setHidden] = useState(true);

    return (
        <div className="bg-white rounded-2xl p-6 my-8 border border-slate-100 shadow-sm max-w-sm mx-auto">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-yellow-200 to-salmon-200 rounded-full"></div>
                    <span className="text-xs font-bold text-slate-700">mon_business_doux</span>
                </div>
                <button onClick={() => setHidden(!hidden)} className="text-slate-400 hover:text-salmon-400">
                    {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
            <div className="aspect-square bg-slate-100 rounded-xl mb-3 relative overflow-hidden">
                <img src="https://images.unsplash.com/photo-1516961642265-531546e84af2?auto=format&fit=crop&w=400&q=80" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3 mb-2 text-slate-600">
                <Heart size={20} className={hidden ? "fill-transparent" : "fill-red-400 text-red-400"} />
                <MessageCircle size={20} />
                <Share2 size={20} />
            </div>
            <div className="text-sm font-bold text-slate-800 mb-1 transition-all">
                {hidden ? <span className="text-slate-400 font-normal italic">Aimé par la communauté</span> : "1,402 J'aime"}
            </div>
            <p className="text-xs text-slate-500">
                <span className="font-bold">mon_business_doux</span> La valeur ne se mesure pas en chiffres, mais en impact...
            </p>
        </div>
    )
}

// 4. Offer Ladder
export const OfferLadder: React.FC = () => {
    const steps = [
        { label: "Gratuit", desc: "Newsletter & Blog", color: "bg-slate-100" },
        { label: "Découverte", desc: "Atelier (29€)", color: "bg-skysoft-100" },
        { label: "Signature", desc: "Formation (197€)", color: "bg-salmon-100" },
        { label: "Premium", desc: "Coaching (900€)", color: "bg-cream-200" },
    ];

    return (
        <div className="my-12 flex flex-col-reverse gap-2 items-center">
            {steps.map((s, i) => (
                <div 
                    key={i}
                    className={`${s.color} rounded-2xl p-4 w-full text-center transition-transform hover:scale-105 cursor-pointer shadow-sm`}
                    style={{ maxWidth: `${100 - (i * 15)}%`, minWidth: '200px' }}
                >
                    <h5 className="font-bold text-slate-700 text-sm">{s.label}</h5>
                    <p className="text-[10px] text-slate-500">{s.desc}</p>
                </div>
            ))}
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">L'Escalier de Valeur</p>
        </div>
    )
}

// 5. Ideal Client Radar
export const IdealClientRadar: React.FC = () => {
    return (
        <div className="bg-slate-50 rounded-full w-64 h-64 mx-auto my-12 relative flex items-center justify-center border border-slate-200">
            {/* Background circles */}
            <div className="absolute w-48 h-48 rounded-full border border-slate-200"></div>
            <div className="absolute w-32 h-32 rounded-full border border-slate-200"></div>
            <div className="absolute w-16 h-16 rounded-full border border-slate-200"></div>
            
            {/* Shape */}
            <div className="absolute w-32 h-32 bg-salmon-400/30 rounded-full blur-xl animate-pulse"></div>
            <svg className="absolute w-full h-full p-8" viewBox="0 0 100 100">
                <polygon points="50,10 90,50 50,90 10,50" fill="rgba(255, 154, 162, 0.4)" stroke="#FF9AA2" strokeWidth="2" />
            </svg>

            {/* Labels */}
            <span className="absolute top-2 text-[10px] font-bold text-slate-500 uppercase bg-white px-2 py-1 rounded-full shadow-sm">Sensible</span>
            <span className="absolute bottom-2 text-[10px] font-bold text-slate-500 uppercase bg-white px-2 py-1 rounded-full shadow-sm">Ambitieuse</span>
            <span className="absolute left-0 text-[10px] font-bold text-slate-500 uppercase bg-white px-2 py-1 rounded-full shadow-sm">Créative</span>
            <span className="absolute right-0 text-[10px] font-bold text-slate-500 uppercase bg-white px-2 py-1 rounded-full shadow-sm">Éthique</span>
            
            <div className="absolute z-10">
                <User className="text-slate-400" size={24}/>
            </div>
        </div>
    )
}

// 6. Nurture Sequence Flow
export const NurtureSequence: React.FC = () => {
    return (
        <div className="my-10 px-4">
            <h4 className="font-serif font-bold text-slate-700 text-center mb-8">Le Chemin de la Confiance</h4>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative">
                {/* Connecting Line (Desktop) */}
                <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-slate-100 -z-10"></div>
                
                {[
                    { title: "Bienvenue", icon: <Gift size={16}/>, color: "bg-skysoft-100 text-skysoft-600" },
                    { title: "Valeur", icon: <Star size={16}/>, color: "bg-cream-200 text-slate-600" },
                    { title: "Connexion", icon: <MessageCircle size={16}/>, color: "bg-salmon-100 text-salmon-500" },
                    { title: "Invitation", icon: <Heart size={16}/>, color: "bg-slate-800 text-white" }
                ].map((step, i) => (
                    <div key={i} className="flex flex-col items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm w-full md:w-32 z-10 transition-transform hover:-translate-y-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${step.color}`}>
                            {step.icon}
                        </div>
                        <span className="text-xs font-bold text-slate-700">{step.title}</span>
                        <span className="text-[10px] text-slate-400">J+{i*2}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 7. Slow Social Post (Text focus)
export const SlowSocialPost: React.FC = () => {
    return (
        <div className="bg-cream-50 p-8 rounded-xl border-l-4 border-salmon-300 my-10 italic font-serif text-slate-700 text-lg leading-relaxed shadow-sm">
            "Et si la vraie stratégie marketing, c'était simplement d'être tellement authentique que les bonnes personnes ne peuvent pas s'empêcher de résonner avec vous ?"
            <div className="mt-4 flex items-center gap-3 not-italic">
                <div className="w-8 h-8 bg-slate-200 rounded-full overflow-hidden">
                    <img src="https://picsum.photos/100/100?grayscale" className="w-full h-full object-cover" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Note du jour</span>
            </div>
        </div>
    )
}

// 8. Partnership Handshake
export const PartnershipHandshake: React.FC = () => {
    return (
        <div className="flex items-center justify-center gap-[-20px] my-12">
            <div className="w-32 h-40 bg-skysoft-100 rounded-2xl border-2 border-white shadow-md transform -rotate-6 z-10 flex flex-col items-center justify-center p-4 text-center">
                <Mic className="text-skysoft-500 mb-2" size={24} />
                <span className="text-xs font-bold text-skysoft-700">Podcast Invité</span>
            </div>
            <div className="w-32 h-40 bg-salmon-100 rounded-2xl border-2 border-white shadow-md transform rotate-6 flex flex-col items-center justify-center p-4 text-center -ml-8 hover:ml-0 transition-all duration-500">
                <User className="text-salmon-500 mb-2" size={24} />
                <span className="text-xs font-bold text-salmon-700">Nouvelle Audience</span>
            </div>
        </div>
    )
}

// 9. Ethical Sales Checklist
export const EthicalSalesChecklist: React.FC = () => {
    const [checks, setChecks] = useState({
        pricing: true,
        urgency: false,
        promise: true,
        refund: false
    });

    const toggle = (key: keyof typeof checks) => {
        setChecks(prev => ({...prev, [key]: !prev[key]}));
    };

    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm my-10">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><ShieldCheck size={18} className="text-skysoft-500"/> Checklist Éthique</h4>
            <div className="space-y-3">
                <div onClick={() => toggle('pricing')} className="flex items-center gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${checks.pricing ? 'bg-skysoft-400 border-skysoft-400 text-white' : 'border-slate-300'}`}>
                        {checks.pricing && <Feather size={12}/>}
                    </div>
                    <span className="text-sm text-slate-600">Prix transparents (pas de frais cachés)</span>
                </div>
                <div onClick={() => toggle('urgency')} className="flex items-center gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${checks.urgency ? 'bg-skysoft-400 border-skysoft-400 text-white' : 'border-slate-300'}`}>
                        {checks.urgency && <Feather size={12}/>}
                    </div>
                    <span className="text-sm text-slate-600">Pas de compte à rebours anxiogène</span>
                </div>
                <div onClick={() => toggle('promise')} className="flex items-center gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${checks.promise ? 'bg-skysoft-400 border-skysoft-400 text-white' : 'border-slate-300'}`}>
                        {checks.promise && <Feather size={12}/>}
                    </div>
                    <span className="text-sm text-slate-600">Promesses réalistes (pas de "devenir riche vite")</span>
                </div>
                <div onClick={() => toggle('refund')} className="flex items-center gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${checks.refund ? 'bg-skysoft-400 border-skysoft-400 text-white' : 'border-slate-300'}`}>
                        {checks.refund && <Feather size={12}/>}
                    </div>
                    <span className="text-sm text-slate-600">Politique de remboursement claire</span>
                </div>
            </div>
        </div>
    )
}

// 10. Gratitude Receipt
export const GratitudeReceipt: React.FC = () => {
    return (
        <div className="bg-white p-6 rounded-none w-64 mx-auto my-12 border-t-4 border-b-4 border-slate-100 shadow-xl relative font-mono text-xs">
            {/* Zigzag borders css trick usually, but simplified here */}
            <div className="text-center mb-6 border-b border-dashed border-slate-200 pb-4">
                <h4 className="font-bold text-lg text-slate-800 uppercase mb-1">Reçu de Joie</h4>
                <p className="text-slate-400">Commande #DOUCEUR-001</p>
                <p className="text-slate-400">{new Date().toLocaleDateString()}</p>
            </div>
            
            <div className="space-y-2 mb-6">
                <div className="flex justify-between">
                    <span>1x Confiance en soi</span>
                    <span className="font-bold">Inestimable</span>
                </div>
                <div className="flex justify-between">
                    <span>1x Plan d'action</span>
                    <span className="font-bold">Clarté</span>
                </div>
                <div className="flex justify-between">
                    <span>∞ Soutien</span>
                    <span className="font-bold">Inclus</span>
                </div>
            </div>

            <div className="border-t border-dashed border-slate-200 pt-4 text-center">
                <p className="text-slate-500 mb-2">Total payé : <span className="font-bold text-slate-800">Engagement</span></p>
                <p className="italic text-slate-400">Merci de faire grandir le monde.</p>
                <div className="mt-4">
                    <Star size={12} className="inline text-slate-300 mx-1"/>
                    <Star size={12} className="inline text-slate-300 mx-1"/>
                    <Star size={12} className="inline text-slate-300 mx-1"/>
                </div>
            </div>
        </div>
    )
}
