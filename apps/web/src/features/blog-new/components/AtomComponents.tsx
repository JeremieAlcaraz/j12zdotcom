import React, { useState, useEffect } from 'react';
import { Heart, Info, Play, Pause, ExternalLink, Coffee, Wind } from 'lucide-react';

// 1. Soft Badge
export const SoftBadge: React.FC<{ children: React.ReactNode; color?: 'salmon' | 'sky' }> = ({ children, color = 'salmon' }) => {
  const style = color === 'salmon'
    ? { backgroundColor: 'var(--blog-salmon-bg)', color: 'var(--blog-salmon)', border: '1px solid var(--blog-salmon-border)' }
    : { backgroundColor: 'var(--blog-sky-bg)', color: 'var(--blog-sky)', border: '1px solid var(--blog-sky-border)' };
  return (
    <span style={style} className="px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase transition-transform hover:scale-105 inline-block mx-1">
      {children}
    </span>
  );
};

// 2. Interactive Highlight
export const InteractiveHighlight: React.FC<{ children: React.ReactNode; tooltip: string }> = ({ children, tooltip }) => {
  return (
    <span className="group relative cursor-help inline-block">
      <span className="absolute bottom-0 left-0 w-full h-2 bg-salmon-200/50 transition-all duration-300 group-hover:h-full group-hover:bg-salmon-200/30 rounded-md -z-10"></span>
      <span className="font-semibold text-slate-700 relative z-10">{children}</span>
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none z-50">
        {tooltip}
        <svg className="absolute text-slate-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
      </span>
    </span>
  );
};

// 3. Reaction Button (Clap/Heart)
export const ReactionButton: React.FC = () => {
  const [count, setCount] = useState(142);
  const [active, setActive] = useState(false);

  const handleClick = () => {
    setCount(c => active ? c - 1 : c + 1);
    setActive(!active);
  };

  return (
    <button
      onClick={handleClick}
      className="group flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 shadow-sm"
      style={active
        ? { backgroundColor: 'var(--blog-salmon-bg)', border: '1px solid var(--blog-salmon-border)', color: 'var(--blog-salmon)' }
        : { backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)', color: 'var(--blog-text-muted)' }}
    >
      <Heart className={`w-5 h-5 transition-transform duration-300 ${active ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
      <span className="font-semibold">{count}</span>
    </button>
  );
};

// 4. Audio Snippet (Fake Player)
export const AudioSnippet: React.FC<{ title: string; duration: string }> = ({ title, duration }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm my-6 w-full max-w-md mx-auto hover:shadow-md transition-shadow">
      <button 
        onClick={() => setPlaying(!playing)}
        className="flex-shrink-0 w-12 h-12 bg-salmon-300 rounded-full flex items-center justify-center text-white hover:bg-salmon-400 transition-colors shadow-salmon-200/50 shadow-lg"
      >
        {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1"/>}
      </button>
      <div className="flex-1">
        <div className="text-xs text-salmon-400 font-bold uppercase tracking-wider">Écouter l'extrait</div>
        <div className="text-slate-700 font-serif italic">{title}</div>
      </div>
      <div className="text-xs text-slate-400 font-mono">{duration}</div>
    </div>
  );
};

// 5. Tooltip Term (Subtle underline)
export const TooltipTerm: React.FC<{ term: string; definition: string }> = ({ term, definition }) => {
  return (
    <span className="group relative cursor-pointer border-b border-dashed border-skysoft-400 text-slate-700 hover:text-skysoft-500 transition-colors">
      {term}
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-white border border-slate-100 shadow-xl rounded-xl text-xs text-slate-500 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 text-center block">
        {definition}
      </span>
    </span>
  );
};

// 6. Mood Divider
export const MoodDivider: React.FC = () => {
  return (
    <div className="flex items-center justify-center gap-4 my-12 opacity-60">
      <div className="h-px w-24" style={{ background: 'linear-gradient(to right, transparent, var(--blog-salmon))' }}></div>
      <div style={{ color: 'var(--blog-salmon)' }}>✦</div>
      <div className="h-px w-24" style={{ background: 'linear-gradient(to left, transparent, var(--blog-salmon))' }}></div>
    </div>
  );
};

// 7. Stat Circle
export const StatCircle: React.FC<{ value: string; label: string }> = ({ value, label }) => {
    return (
        <div className="flex flex-col items-center justify-center p-6 rounded-full w-40 h-40 shadow-sm hover:shadow-md transition-all mx-auto" style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)' }}>
            <span className="text-3xl font-serif font-bold" style={{ color: 'var(--blog-salmon)' }}>{value}</span>
            <span className="text-xs mt-2 text-center font-semibold uppercase tracking-wide" style={{ color: 'var(--blog-text-light)' }}>{label}</span>
        </div>
    )
}

// 8. Link Button
export const SoftLinkButton: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => {
    return (
        <a href={href} className="inline-flex items-center gap-2 px-5 py-2.5 bg-skysoft-100 text-skysoft-500 rounded-xl font-semibold hover:bg-skysoft-200 transition-colors text-sm">
            {children}
            <ExternalLink size={14} />
        </a>
    )
}

// 21. Breathing Circle (Animation)
export const BreathingCircle: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="relative flex items-center justify-center w-32 h-32">
         <div className="absolute inset-0 bg-skysoft-200 rounded-full opacity-30 animate-[ping_4s_ease-in-out_infinite]"></div>
         <div className="absolute inset-2 bg-skysoft-300 rounded-full opacity-40 animate-[pulse_4s_ease-in-out_infinite]"></div>
         <div className="relative z-10 bg-white p-4 rounded-full shadow-sm">
            <Wind className="text-skysoft-500 w-8 h-8" />
         </div>
      </div>
      <p className="mt-4 text-xs font-bold text-skysoft-500 uppercase tracking-widest animate-pulse">Inspirez... Expirez...</p>
    </div>
  )
}

// 22. Typewriter Text
export const TypewriterText: React.FC<{ text: string }> = ({ text }) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        let i = 0;
        const intervalId = setInterval(() => {
            setDisplayedText(text.substring(0, i + 1));
            i++;
            if (i === text.length) clearInterval(intervalId);
        }, 100);
        return () => clearInterval(intervalId);
    }, [text]);

    return (
        <span className="font-mono text-salmon-500 bg-salmon-50 px-2 rounded-md">
            {displayedText}<span className="animate-blink border-r-2 border-salmon-500 ml-1"></span>
        </span>
    );
}

// 23. Zen Checkpoint
export const ZenCheckpoint: React.FC = () => {
    const [taken, setTaken] = useState(false);

    if (taken) {
        return (
            <div className="rounded-2xl p-6 my-8 text-center animate-fade-in" style={{ backgroundColor: 'var(--blog-sky-bg)', border: '1px solid var(--blog-sky-border)' }}>
                <p className="font-serif italic text-lg" style={{ color: 'var(--blog-sky)' }}>"Le calme est la plus haute forme de pouvoir."</p>
                <p className="text-xs mt-2 uppercase tracking-wide" style={{ color: 'var(--blog-sky)' }}>Merci d'avoir pris ce temps.</p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl p-8 my-8 flex flex-col items-center text-center" style={{ backgroundColor: 'var(--blog-card-bg-subtle)', border: '1px solid var(--blog-card-border)' }}>
            <Coffee className="w-8 h-8 mb-3" style={{ color: 'var(--blog-text-light)' }} />
            <h4 className="font-bold mb-2" style={{ color: 'var(--blog-text)' }}>Pause Lecture</h4>
            <p className="text-sm mb-4 max-w-sm" style={{ color: 'var(--blog-text-muted)' }}>Vous êtes à la moitié de l'article. Prenez une grande inspiration. Tout va bien.</p>
            <button
                onClick={() => setTaken(true)}
                className="px-6 py-2 text-sm font-bold rounded-full transition-all"
                style={{ backgroundColor: 'var(--blog-card-bg)', border: '1px solid var(--blog-card-border)', color: 'var(--blog-text-muted)' }}
            >
                Je suis prêt(e) à continuer
            </button>
        </div>
    )
}
