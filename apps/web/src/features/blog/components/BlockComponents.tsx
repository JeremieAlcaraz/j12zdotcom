import React, { useState, useRef, useEffect } from 'react';
import { Quote, ChevronDown, Check, ArrowRight, Star, ShoppingBag, Mail, Copy, CheckCheck, Smile, Meh, Frown, Layers, Calendar, MapPin, Clock } from 'lucide-react';
import { SoftBadge } from './AtomComponents';
import type { TableRow, ProductProps } from './types';

// 9. Quote Card
export const QuoteCard: React.FC<{ text: string; author: string }> = ({ text, author }) => {
  return (
    <div className="relative p-8 my-10 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)]" style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)' }}>
      <Quote className="absolute top-6 left-6 w-10 h-10 opacity-30 rotate-180" style={{ color: 'var(--blog-salmon)' }} />
      <p className="relative z-10 text-xl md:text-2xl font-serif italic leading-relaxed text-center px-4" style={{ color: 'var(--blog-text)' }}>
        "{text}"
      </p>
      <div className="mt-6 text-center">
        <span className="block w-12 h-1 mx-auto rounded-full mb-3" style={{ backgroundColor: 'var(--blog-salmon)' }}></span>
        <cite className="text-sm font-bold not-italic uppercase tracking-widest" style={{ color: 'var(--blog-text-light)' }}>{author}</cite>
      </div>
    </div>
  );
};

// 10. Info Accordion
export const InfoAccordion: React.FC<{ title: string; content: string }> = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl mb-4 overflow-hidden transition-all duration-300 hover:shadow-sm" style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left font-semibold"
        style={{ color: 'var(--blog-text)' }}
      >
        <span>{title}</span>
        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--blog-salmon)' }} />
      </button>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-5 pt-0 leading-relaxed text-sm" style={{ color: 'var(--blog-text-muted)' }}>
          {content}
        </div>
      </div>
    </div>
  );
};

// 11. Comparison Table
export const ComparisonTable: React.FC<{ rows: TableRow[] }> = ({ rows }) => {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-sm my-8 bg-white">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-cream-100 text-slate-500 text-xs uppercase tracking-wider">
            <th className="p-4 font-bold">Critère</th>
            <th className="p-4 font-bold text-slate-400">Avant</th>
            <th className="p-4 font-bold text-salmon-400">Maintenant (La méthode douce)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-slate-50 hover:bg-cream-50 transition-colors">
              <td className="p-4 font-semibold text-slate-700 text-sm">{row.feature}</td>
              <td className="p-4 text-slate-400 text-sm">{row.oldWay}</td>
              <td className="p-4 text-slate-600 font-medium bg-salmon-100/20 text-sm">{row.newWay}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// 12. Product Card (Ad)
export const ProductCard: React.FC<ProductProps> = ({ name, description, price, image }) => {
  return (
    <div className="flex flex-col md:flex-row items-center gap-6 p-6 bg-white rounded-3xl border-2 border-dashed border-skysoft-200 my-10 max-w-2xl mx-auto hover:border-skysoft-300 transition-colors">
      <div className="relative w-32 h-32 flex-shrink-0">
        <img src={image} alt={name} className="w-full h-full object-cover rounded-2xl shadow-md" />
        <div className="absolute -top-2 -right-2 bg-salmon-300 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
            Coup de Cœur
        </div>
      </div>
      <div className="flex-1 text-center md:text-left">
        <h4 className="font-serif text-lg font-bold text-slate-800 mb-1">{name}</h4>
        <p className="text-sm text-slate-500 mb-3">{description}</p>
        <div className="flex items-center justify-center md:justify-start gap-3">
          <span className="font-bold text-skysoft-400 text-lg">{price}</span>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold uppercase hover:bg-slate-700 transition-all hover:gap-3">
            <span>Découvrir</span>
            <ShoppingBag size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

// 13. Key Takeaway List
export const KeyTakeawayList: React.FC<{ points: string[] }> = ({ points }) => {
  return (
    <div className="p-8 rounded-3xl my-8" style={{ backgroundColor: 'var(--blog-sky-bg)' }}>
      <h3 className="flex items-center gap-2 font-serif text-xl font-bold mb-6" style={{ color: 'var(--blog-text)' }}>
        <Star size={24} className="fill-current" style={{ color: 'var(--blog-sky)' }} />
        L'essentiel à retenir
      </h3>
      <ul className="space-y-4">
        {points.map((point, i) => (
          <li key={i} className="flex items-start gap-3">
            <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-sky-border)' }}>
              <Check size={12} style={{ color: 'var(--blog-sky)' }} />
            </div>
            <span className="text-sm leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// 14. Newsletter Box
export const NewsletterBox: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-800 text-white p-8 md:p-12 my-12 text-center">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-salmon-400 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-skysoft-400 rounded-full blur-3xl opacity-20"></div>
        
        <div className="relative z-10">
            <Mail className="mx-auto text-salmon-300 mb-4 w-8 h-8" />
            <h3 className="font-serif text-2xl font-bold mb-2">La Lettre Douce</h3>
            <p className="text-slate-400 mb-6 text-sm max-w-md mx-auto">Rejoignez 12,000 créatifs pour une dose hebdomadaire d'inspiration calme et réfléchie.</p>
            
            <form className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input 
                    type="email" 
                    placeholder="votre@email.doux" 
                    className="flex-1 px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 focus:outline-none focus:border-salmon-300 text-sm text-white placeholder-slate-500 transition-colors"
                />
                <button className="px-6 py-3 bg-salmon-300 text-white font-bold rounded-xl hover:bg-salmon-400 transition-colors text-sm shadow-lg shadow-salmon-900/20">
                    S'inscrire
                </button>
            </form>
            <p className="text-[10px] text-slate-500 mt-4">Pas de spam, promis. Juste de la douceur.</p>
        </div>
    </div>
  );
};

// 15. Gallery Grid
export const GalleryGrid: React.FC<{ images: string[] }> = ({ images }) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-8">
            {images.map((src, i) => (
                <div key={i} className={`relative rounded-2xl overflow-hidden group ${i === 0 ? 'col-span-2 row-span-2' : 'col-span-1 row-span-1 h-48 md:h-auto'}`}>
                    <img src={src} alt={`Gallery ${i}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                </div>
            ))}
        </div>
    )
}

// 16. Related Post Card
export const RelatedPostCard: React.FC<{ title: string; category: string; image: string }> = ({ title, category, image }) => {
    return (
        <div className="group cursor-pointer">
            <div className="overflow-hidden rounded-2xl mb-3 aspect-[4/3]">
                <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <SoftBadge color="sky">{category}</SoftBadge>
            <h4 className="mt-2 font-serif text-slate-700 font-bold group-hover:text-salmon-400 transition-colors">{title}</h4>
        </div>
    )
}

// 17. Author Bio
export const AuthorBio: React.FC = () => {
    return (
        <div className="flex items-center gap-4 p-4 rounded-2xl mt-8" style={{ backgroundColor: 'var(--blog-card-bg-subtle)', border: '1px solid var(--blog-card-border)' }}>
            <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-14 h-14 rounded-full border-2 shadow-sm" style={{ borderColor: 'var(--blog-card-bg)' }} />
            <div>
                <p className="text-xs font-bold tracking-wider mb-1 uppercase" style={{ color: 'var(--blog-text-light)' }}>Écrit par</p>
                <h4 className="font-serif font-bold" style={{ color: 'var(--blog-text)' }}>Léa Doucet</h4>
                <p className="text-xs" style={{ color: 'var(--blog-text-muted)' }}>Designer UX & Passionnée de thé vert.</p>
            </div>
        </div>
    )
}

// 24. Soft Code Block
export const SoftCodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="rounded-2xl bg-slate-800 text-slate-200 my-8 overflow-hidden shadow-xl border border-slate-700">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900/50 border-b border-slate-700">
                <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-salmon-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-skysoft-400"></div>
                </div>
                <div className="text-xs text-slate-500 uppercase font-mono">{language}</div>
                <button onClick={handleCopy} className="text-slate-400 hover:text-white transition-colors">
                    {copied ? <CheckCheck size={16} /> : <Copy size={16} />}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed">
                <code>{code}</code>
            </pre>
        </div>
    );
}

// 25. Before / After Slider
export const BeforeAfterSlider: React.FC<{ beforeImg: string; afterImg: string }> = ({ beforeImg, afterImg }) => {
    const [sliderValue, setSliderValue] = useState(50);
    
    return (
        <div className="relative w-full aspect-video rounded-3xl overflow-hidden my-12 cursor-ew-resize select-none shadow-lg">
            <div className="absolute inset-0">
                <img src={afterImg} alt="After" className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4 bg-skysoft-500/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">Après</div>
            </div>
            <div 
                className="absolute inset-0 overflow-hidden border-r-2 border-white"
                style={{ width: `${sliderValue}%` }}
            >
                <img src={beforeImg} alt="Before" className="w-full h-full object-cover" style={{ width: '100vw', maxWidth: 'none' }} /> {/* Trick to keep aspect ratio */}
                <div className="absolute top-4 left-4 bg-slate-800/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">Avant</div>
            </div>
            <input 
                type="range" 
                min="0" 
                max="100" 
                value={sliderValue} 
                onChange={(e) => setSliderValue(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
            <div 
                className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 z-10 pointer-events-none"
                style={{ left: `${sliderValue}%` }}
            >
                <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-400">
                    <div className="flex gap-0.5">
                        <div className="w-0.5 h-3 bg-current"></div>
                        <div className="w-0.5 h-3 bg-current"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// 26. Vertical Stepper
export const VerticalStepper: React.FC<{ steps: {title: string, desc: string}[] }> = ({ steps }) => {
    return (
        <div className="my-10 pl-4 border-l-2" style={{ borderColor: 'var(--blog-card-border)' }}>
            {steps.map((step, i) => (
                <div key={i} className="relative pl-8 pb-8 last:pb-0">
                    <div className="absolute -left-[21px] top-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm z-10" style={{ backgroundColor: 'var(--blog-card-bg-subtle)', border: '2px solid var(--blog-salmon-border)', color: 'var(--blog-salmon)' }}>
                        {i + 1}
                    </div>
                    <h4 className="font-bold text-lg mb-2" style={{ color: 'var(--blog-text)' }}>{step.title}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>{step.desc}</p>
                </div>
            ))}
        </div>
    )
}

// 27. Mood Slider
export const MoodSlider: React.FC = () => {
    const [mood, setMood] = useState(50);

    const getBg = () => {
        if (mood < 30) return 'var(--blog-sky-bg)';
        if (mood > 70) return 'var(--blog-salmon-bg)';
        return 'var(--blog-card-bg-subtle)';
    }

    return (
        <div className="p-8 rounded-3xl transition-colors duration-700 my-10 text-center" style={{ backgroundColor: getBg() }}>
            <h4 className="font-serif text-xl mb-6" style={{ color: 'var(--blog-text)' }}>Comment vous sentez-vous face à cette interface ?</h4>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest mb-4 px-2" style={{ color: 'var(--blog-text-light)' }}>
                <span>Calme</span>
                <span>Énergique</span>
            </div>
            <input
                type="range"
                min="0"
                max="100"
                value={mood}
                onChange={(e) => setMood(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ backgroundColor: 'var(--blog-card-border)', accentColor: 'var(--blog-salmon)' } as React.CSSProperties}
            />
            <p className="mt-4 italic text-sm transition-opacity duration-300" style={{ color: 'var(--blog-text-muted)' }}>
                {mood < 30 ? "La sérénité avant tout." : mood > 70 ? "Un peu de peps !" : "L'équilibre parfait."}
            </p>
        </div>
    )
}

// 28. Sentiment Poll
export const SentimentPoll: React.FC = () => {
    const [selected, setSelected] = useState<string | null>(null);

    const options = [
        { id: 'happy', icon: <Smile />, label: "Inspiré(e)" },
        { id: 'neutral', icon: <Meh />, label: "Intéressé(e)" },
        { id: 'sad', icon: <Frown />, label: "Sceptique" },
    ];

    return (
        <div className="rounded-2xl p-6 my-8" style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)' }}>
            <h5 className="font-bold mb-4 text-center" style={{ color: 'var(--blog-text)' }}>Un avis rapide ?</h5>
            <div className="flex justify-center gap-4">
                {options.map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => setSelected(opt.id)}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-300 w-24"
                        style={selected === opt.id
                            ? { backgroundColor: 'var(--blog-sky-bg)', color: 'var(--blog-sky)', transform: 'scale(1.05)' }
                            : { backgroundColor: 'var(--blog-card-bg-subtle)', color: 'var(--blog-text-light)' }}
                    >
                        {opt.icon}
                        <span className="text-xs font-medium">{opt.label}</span>
                    </button>
                ))}
            </div>
            {selected && <p className="text-center text-xs mt-4 animate-fade-in" style={{ color: 'var(--blog-sky)' }}>Merci pour votre retour !</p>}
        </div>
    )
}

// CTA aliases (consistent Cta suffix)
export const NewsletterBoxCta = NewsletterBox;
export const ProductCardCta = ProductCard;

// EventCardCta
interface EventCardCtaProps {
  title: string;
  date: string;
  location: string;
  duration?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export const EventCardCta: React.FC<EventCardCtaProps> = ({
  title,
  date,
  location,
  duration,
  ctaLabel = 'Je m\'inscris',
  ctaHref = '#',
}) => {
  return (
    <div className="flex flex-col md:flex-row items-center gap-6 p-6 rounded-3xl border-2 border-dashed my-10 max-w-2xl mx-auto transition-colors"
      style={{ backgroundColor: 'var(--blog-sky-bg)', borderColor: 'var(--blog-sky-border)' }}>
      <div className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm"
        style={{ backgroundColor: 'var(--blog-card-bg)' }}>
        <Calendar className="w-8 h-8" style={{ color: 'var(--blog-sky)' }} />
      </div>
      <div className="flex-1 text-center md:text-left">
        <h4 className="font-serif text-lg font-bold mb-2" style={{ color: 'var(--blog-text)' }}>{title}</h4>
        <div className="flex flex-wrap justify-center md:justify-start gap-3 text-xs mb-4" style={{ color: 'var(--blog-text-muted)' }}>
          <span className="flex items-center gap-1"><Clock size={12} />{date}</span>
          <span className="flex items-center gap-1"><MapPin size={12} />{location}</span>
          {duration && <span className="flex items-center gap-1"><ArrowRight size={12} />{duration}</span>}
        </div>
        <a href={ctaHref}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase transition-all hover:gap-3"
          style={{ backgroundColor: 'var(--blog-sky)', color: 'white' }}>
          {ctaLabel} <ArrowRight size={14} />
        </a>
      </div>
    </div>
  );
};

// 29. Glass Card definition
export const GlassCard: React.FC<{ word: string, def: string }> = ({ word, def }) => {
    return (
        <div className="relative overflow-hidden rounded-2xl p-6 my-6 backdrop-blur-md shadow-sm" style={{ backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 70%, transparent)', border: '1px solid var(--blog-card-border)' }}>
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-20" style={{ backgroundColor: 'var(--blog-salmon)' }}></div>
            <h4 className="font-serif text-lg font-bold mb-2 relative z-10" style={{ color: 'var(--blog-text)' }}>{word}</h4>
            <p className="text-sm relative z-10 leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>{def}</p>
        </div>
    )
}
