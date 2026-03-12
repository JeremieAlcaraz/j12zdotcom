import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, Type, Volume2, VolumeX, Moon, Sun, 
  Move, Layers, BarChart, Bell, MousePointer, 
  Image as ImageIcon, Loader, Coffee, Wand2 
} from 'lucide-react';

// 1. Soft Color Palette Generator
export const SoftColorPalette: React.FC = () => {
  const [colors, setColors] = useState(['#FFD1D5', '#E6F7FF', '#F7F5F3', '#B5EAD7']);
  
  const regenerate = () => {
    // Fake random generator for aesthetic pastels
    const pastels = ['#FF9AA2', '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7', '#C7CEEA', '#F0E6EF', '#E6F7FF'];
    const newSet = Array(4).fill(0).map(() => pastels[Math.floor(Math.random() * pastels.length)]);
    setColors(newSet);
  };

  return (
    <div className="my-8 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-serif font-bold text-slate-700 flex items-center gap-2"><Palette size={18}/> Générateur d'Harmonie</h4>
        <button onClick={regenerate} className="text-xs font-bold text-salmon-400 hover:text-salmon-500 uppercase tracking-wide">Mélanger</button>
      </div>
      <div className="flex gap-2 h-24">
        {colors.map((c, i) => (
          <div key={i} className="flex-1 rounded-2xl transition-all duration-500 hover:flex-[2] group relative cursor-pointer" style={{ backgroundColor: c }}>
             <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-slate-600 opacity-0 group-hover:opacity-100 bg-white/50 px-2 py-1 rounded-full transition-opacity">{c}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 2. Font Playground
export const FontPlayground: React.FC = () => {
  const [font, setFont] = useState<'sans' | 'serif'>('serif');
  return (
    <div className="my-8 p-8 bg-cream-100 rounded-3xl text-center">
      <div className="flex justify-center gap-4 mb-6">
        <button onClick={() => setFont('serif')} className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${font === 'serif' ? 'bg-salmon-300 text-white' : 'bg-white text-slate-400'}`}>Serif (Émotion)</button>
        <button onClick={() => setFont('sans')} className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${font === 'sans' ? 'bg-skysoft-400 text-white' : 'bg-white text-slate-400'}`}>Sans (Clarté)</button>
      </div>
      <p className={`text-3xl md:text-4xl text-slate-800 transition-all duration-500 ${font === 'serif' ? 'font-serif italic' : 'font-sans font-light'}`}>
        "La simplicité est la sophistication suprême."
      </p>
    </div>
  );
};

// 3. Soft Switch
export const SoftSwitch: React.FC = () => {
  const [isOn, setIsOn] = useState(false);
  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-50 my-4 shadow-sm">
        <span className="text-sm font-medium text-slate-600">Mode "Focus Doux"</span>
        <button 
            onClick={() => setIsOn(!isOn)}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-500 ${isOn ? 'bg-skysoft-300' : 'bg-slate-200'}`}
        >
            <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-500 ${isOn ? 'translate-x-6' : 'translate-x-0'}`}></div>
        </button>
    </div>
  );
};

// 4. Glass Modal (Visual only)
export const GlassModal: React.FC = () => {
    return (
        <div className="relative h-64 w-full bg-gradient-to-br from-salmon-100 to-skysoft-100 rounded-3xl my-8 flex items-center justify-center overflow-hidden">
             <div className="absolute w-32 h-32 bg-salmon-300 rounded-full blur-3xl -top-10 -left-10 animate-pulse"></div>
             <div className="absolute w-40 h-40 bg-skysoft-300 rounded-full blur-3xl -bottom-10 -right-10 animate-pulse" style={{animationDelay: '1s'}}></div>
             
             <div className="relative z-10 w-64 h-32 bg-white/30 backdrop-blur-xl border border-white/50 rounded-2xl shadow-lg p-6 flex flex-col justify-between">
                <div className="flex gap-2">
                    <div className="w-3 h-3 bg-salmon-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-slate-300 rounded-full"></div>
                </div>
                <div className="space-y-2">
                    <div className="h-2 bg-slate-500/10 rounded w-3/4"></div>
                    <div className="h-2 bg-slate-500/10 rounded w-1/2"></div>
                </div>
             </div>
        </div>
    )
}

// 5. Skeleton Loader (Soft)
export const SkeletonSoft: React.FC = () => {
    return (
        <div className="p-6 bg-white rounded-3xl border border-slate-100 my-8 space-y-4">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-cream-200 rounded-full animate-pulse"></div>
                <div className="space-y-2 flex-1">
                    <div className="h-3 bg-cream-200 rounded-full w-1/3 animate-pulse"></div>
                    <div className="h-2 bg-cream-100 rounded-full w-1/4 animate-pulse"></div>
                </div>
            </div>
            <div className="h-32 bg-cream-100 rounded-2xl animate-pulse w-full"></div>
            <p className="text-center text-xs text-slate-300 mt-2">Le chargement aussi peut être doux.</p>
        </div>
    )
}

// 6. Magnetic Button
export const MagneticButton: React.FC<{text: string}> = ({text}) => {
    const btnRef = useRef<HTMLButtonElement>(null);
    const [pos, setPos] = useState({x: 0, y: 0});

    const handleMouseMove = (e: React.MouseEvent) => {
        if(!btnRef.current) return;
        const rect = btnRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        setPos({x: x * 0.2, y: y * 0.2});
    };

    const handleMouseLeave = () => setPos({x: 0, y: 0});

    return (
        <div className="flex justify-center my-8">
            <button 
                ref={btnRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
                className="px-8 py-4 bg-slate-800 text-white rounded-full font-bold shadow-xl shadow-slate-200 transition-transform duration-100 ease-out hover:scale-105 active:scale-95 flex items-center gap-2"
            >
                <MousePointer size={16} className="text-salmon-300"/>
                {text}
            </button>
        </div>
    )
}

// 7. Tilt Card
export const TiltCard: React.FC = () => {
    return (
        <div className="group perspective-1000 my-12 flex justify-center">
            <div className="w-64 h-80 bg-white rounded-3xl shadow-xl border border-slate-100 transition-transform duration-500 group-hover:rotate-y-12 group-hover:rotate-x-12 relative overflow-hidden transform-style-3d">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 z-10 pointer-events-none"></div>
                <img src="https://images.unsplash.com/photo-1507643179173-442f8c56faed?auto=format&fit=crop&w=600&q=80" alt="Serene" className="w-full h-1/2 object-cover" />
                <div className="p-6">
                    <h3 className="font-serif font-bold text-xl text-slate-800 mb-2">Profondeur</h3>
                    <p className="text-sm text-slate-500">Passez la souris pour sentir la dimension sans lunettes 3D.</p>
                </div>
            </div>
        </div>
    )
}

// 8. Wave Divider
export const WaveDivider: React.FC = () => {
    return (
        <div className="w-full overflow-hidden leading-[0] my-8 opacity-50">
            <svg className="relative block w-[calc(100%+1.3px)] h-[50px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" className="fill-skysoft-100"></path>
            </svg>
        </div>
    )
}

// 9. Sound Board
export const SoundBoard: React.FC = () => {
    const [active, setActive] = useState<number | null>(null);
    const sounds = [
        { id: 1, name: "Pluie", icon: "🌧️" },
        { id: 2, name: "Café", icon: "☕" },
        { id: 3, name: "Forêt", icon: "🌲" },
    ];

    return (
        <div className="bg-slate-800 rounded-3xl p-6 text-white my-8">
            <h4 className="flex items-center gap-2 font-bold mb-4 text-salmon-300"><Volume2 size={18}/> Ambiance Sonore</h4>
            <div className="flex gap-4">
                {sounds.map(s => (
                    <button 
                        key={s.id}
                        onClick={() => setActive(active === s.id ? null : s.id)}
                        className={`flex-1 py-4 rounded-xl border border-slate-600 transition-all ${active === s.id ? 'bg-salmon-400 border-salmon-400 text-white' : 'hover:bg-slate-700 text-slate-400'}`}
                    >
                        <div className="text-2xl mb-1">{s.icon}</div>
                        <div className="text-xs font-bold uppercase">{s.name}</div>
                    </button>
                ))}
            </div>
            {active && <div className="mt-4 text-center text-xs text-slate-400 animate-pulse">Son en cours de lecture... (Imaginaire)</div>}
        </div>
    )
}

// 10. Image Reveal
export const ImageReveal: React.FC = () => {
    return (
        <div className="relative h-64 rounded-3xl overflow-hidden my-8 group">
            <img src="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=80" className="absolute inset-0 w-full h-full object-cover" alt="Hidden" />
            <div className="absolute inset-0 bg-cream-100 flex items-center justify-center transition-transform duration-700 ease-in-out group-hover:-translate-x-full">
                <span className="text-slate-400 font-serif text-xl italic px-8 text-center">Glissez la souris ici pour révéler la beauté</span>
            </div>
        </div>
    )
}

// 11. Cursor Follower (Simulated inside container)
export const CursorFollower: React.FC = () => {
    const boxRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState({x: 0, y: 0});
    const [hovered, setHovered] = useState(false);

    const move = (e: React.MouseEvent) => {
        if(!boxRef.current) return;
        const rect = boxRef.current.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    return (
        <div 
            ref={boxRef}
            onMouseMove={move}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="h-40 bg-skysoft-50 rounded-2xl border-2 border-dashed border-skysoft-200 relative overflow-hidden cursor-none my-8 flex items-center justify-center"
        >
            <p className="text-skysoft-400 font-bold uppercase text-xs tracking-widest pointer-events-none">Zone de curseur doux</p>
            {hovered && (
                <div 
                    className="absolute w-8 h-8 rounded-full bg-salmon-300 mix-blend-multiply pointer-events-none transition-transform duration-75"
                    style={{ left: pos.x, top: pos.y, transform: 'translate(-50%, -50%)' }}
                ></div>
            )}
        </div>
    )
}

// 12. Scroll Progress Circular
export const ScrollProgressCircular: React.FC = () => {
    const [pct, setPct] = useState(0);
    useEffect(() => {
        const scroll = () => {
            const winScroll = document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            setPct(Math.round((winScroll / height) * 100));
        }
        window.addEventListener('scroll', scroll);
        return () => window.removeEventListener('scroll', scroll);
    }, []);
    
    return (
        <div className="fixed bottom-8 left-8 z-40 hidden md:block">
            <div className="relative w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-lg border border-slate-50">
                <svg className="w-full h-full transform -rotate-90 p-1">
                    <circle cx="20" cy="20" r="18" stroke="#f1f5f9" strokeWidth="3" fill="none" />
                    <circle cx="20" cy="20" r="18" stroke="#FF9AA2" strokeWidth="3" fill="none" strokeDasharray="113" strokeDashoffset={113 - (113 * pct) / 100} className="transition-all duration-300" />
                </svg>
                <span className="absolute text-[10px] font-bold text-slate-400">{pct}%</span>
            </div>
        </div>
    )
}

// 13. Notification Toast
export const NotificationToast: React.FC = () => {
    const [show, setShow] = useState(false);
    return (
        <div className="my-8 text-center">
            <button onClick={() => setShow(true)} className="px-4 py-2 bg-cream-200 text-slate-600 rounded-lg text-sm font-bold hover:bg-cream-300 transition-colors">Test Notification Douce</button>
            <div className={`fixed top-24 right-4 bg-white border-l-4 border-skysoft-400 shadow-xl p-4 rounded-lg flex items-center gap-3 transition-all duration-500 z-50 max-w-xs ${show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
                <div className="bg-skysoft-100 p-2 rounded-full text-skysoft-500"><Bell size={16}/></div>
                <div className="text-left">
                    <h5 className="font-bold text-slate-700 text-sm">Juste une info</h5>
                    <p className="text-xs text-slate-500">Sans urgence, prenez votre temps.</p>
                </div>
                <button onClick={() => setShow(false)} className="text-slate-300 hover:text-slate-500 ml-2">&times;</button>
            </div>
        </div>
    )
}

// 14. Confetti Button
export const ConfettiButton: React.FC = () => {
    const [particles, setParticles] = useState<{id:number, x:number, y:number, color:string}[]>([]);
    
    const pop = () => {
        const newParticles = Array.from({length: 20}).map((_, i) => ({
            id: Date.now() + i,
            x: (Math.random() - 0.5) * 200,
            y: (Math.random() - 1) * 200,
            color: ['#FF9AA2', '#B5EAD7', '#FFDAC1'][Math.floor(Math.random() * 3)]
        }));
        setParticles(newParticles);
        setTimeout(() => setParticles([]), 1000);
    }

    return (
        <div className="flex justify-center my-8 relative">
            <button onClick={pop} className="px-6 py-3 bg-salmon-100 text-salmon-500 font-bold rounded-2xl hover:bg-salmon-200 transition-colors flex items-center gap-2">
                <Wand2 size={18} /> Célébrer l'instant
            </button>
            {particles.map(p => (
                <div 
                    key={p.id}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full animate-ping"
                    style={{ 
                        backgroundColor: p.color, 
                        transform: `translate(${p.x}px, ${p.y}px)`,
                        transition: 'transform 0.5s ease-out, opacity 0.5s ease-out'
                    }}
                ></div>
            ))}
        </div>
    )
}

// 15. Accordion Gallery
export const AccordionGallery: React.FC = () => {
    return (
        <div className="flex gap-2 h-64 my-12 w-full overflow-hidden rounded-3xl">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex-1 hover:flex-[3] transition-all duration-500 ease-in-out relative group overflow-hidden cursor-pointer">
                    <img src={`https://picsum.photos/400/600?random=${i+20}`} className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500" />
                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/60 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity delay-200">
                        <span className="text-white font-serif italic text-sm">Image {i}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}

// 16. Typing Indicator
export const TypingIndicator: React.FC = () => {
    return (
        <div className="flex items-center gap-2 p-4 bg-white rounded-2xl w-fit border border-slate-100 my-4 shadow-sm">
            <div className="w-2 h-2 bg-salmon-300 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-salmon-300 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-salmon-300 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            <span className="text-xs text-slate-400 ml-2">Le système réfléchit...</span>
        </div>
    )
}

// 17. Gentle Chart
export const GentleChart: React.FC = () => {
    return (
        <div className="p-6 bg-white rounded-3xl border border-slate-100 my-8">
            <h4 className="flex items-center gap-2 font-bold text-slate-700 mb-6"><BarChart size={18}/> Données Douces</h4>
            <div className="flex items-end justify-between h-32 gap-2">
                {[40, 70, 50, 90, 60, 80].map((h, i) => (
                    <div key={i} className="w-full bg-cream-100 rounded-t-xl relative group overflow-hidden">
                        <div 
                            className="absolute bottom-0 left-0 w-full bg-skysoft-200 transition-all duration-1000 ease-out rounded-t-xl group-hover:bg-skysoft-300"
                            style={{ height: `${h}%` }}
                        ></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

// 18. Drag Drop Zone (Fake)
export const DragDropZone: React.FC = () => {
    return (
        <div className="border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center my-8 hover:border-salmon-300 hover:bg-salmon-50 transition-colors cursor-grab active:cursor-grabbing">
            <Layers className="mx-auto text-slate-300 mb-3" size={32} />
            <p className="text-slate-500 font-medium">Déposez vos soucis ici</p>
            <p className="text-xs text-slate-400 mt-1">Ils seront transformés en poussière d'étoiles</p>
        </div>
    )
}

// 19. Text Texture
export const TextTexture: React.FC<{text: string}> = ({text}) => {
    return (
        <h2 className="text-4xl md:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700 bg-[length:200%_auto] hover:animate-[shine_3s_linear_infinite] cursor-default my-8 leading-tight">
            {text}
        </h2>
    )
}

// 20. Focus Timer
export const FocusTimer: React.FC = () => {
    const [time, setTime] = useState(25);
    return (
        <div className="flex items-center justify-between p-4 bg-skysoft-50 rounded-2xl border border-skysoft-100 my-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-skysoft-500 shadow-sm">
                    <Coffee size={20} />
                </div>
                <div>
                    <div className="font-bold text-skysoft-700">Mode Focus</div>
                    <div className="text-xs text-skysoft-500">25 minutes de calme</div>
                </div>
            </div>
            <div className="text-2xl font-mono text-skysoft-600 font-bold tracking-widest">{time}:00</div>
        </div>
    )
}
