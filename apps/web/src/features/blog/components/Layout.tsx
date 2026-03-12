import React, { useEffect, useState } from 'react';
import { Share2, MessageCircle, ArrowUp, Menu, ChevronDown, Star } from 'lucide-react';
import { ReactionButton } from './AtomComponents';

// 18. Reading Progress Bar
export const ReadingProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setProgress(Number(scroll));
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-1.5 z-50 bg-slate-100/50 backdrop-blur-sm">
      <div 
        className="h-full bg-gradient-to-r from-salmon-300 to-skysoft-300 transition-all duration-100 ease-out rounded-r-full"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
};

// 19. Floating Action Menu
export const FloatingActionMenu: React.FC = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const toggleVisible = () => {
            const scrolled = document.documentElement.scrollTop;
            if (scrolled > 300) setVisible(true);
            else setVisible(false);
        };
        window.addEventListener('scroll', toggleVisible);
        return () => window.removeEventListener('scroll', toggleVisible);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className={`fixed bottom-8 right-8 flex flex-col gap-3 transition-all duration-500 z-40 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <button className="p-3 bg-white text-slate-400 rounded-full shadow-md hover:text-salmon-400 hover:shadow-lg transition-all border border-slate-50">
                <Share2 size={20} />
            </button>
            <button className="p-3 bg-white text-slate-400 rounded-full shadow-md hover:text-skysoft-400 hover:shadow-lg transition-all border border-slate-50">
                <MessageCircle size={20} />
            </button>
            <button onClick={scrollToTop} className="p-3 bg-slate-800 text-white rounded-full shadow-lg hover:bg-salmon-400 transition-all">
                <ArrowUp size={20} />
            </button>
        </div>
    )
}

// 20. Simple Footer
export const Footer: React.FC = () => {
    return (
        <footer className="mt-20 border-t border-slate-100 bg-white pt-16 pb-8">
            <div className="max-w-4xl mx-auto px-6 text-center">
                <h2 className="font-serif text-2xl font-bold text-slate-800 mb-6">Douceur & Code</h2>
                <div className="flex justify-center gap-6 mb-8 text-sm text-slate-500">
                    <a href="#" className="hover:text-salmon-400 transition-colors">À propos</a>
                    <a href="#" className="hover:text-salmon-400 transition-colors">Manifeste</a>
                    <a href="#" className="hover:text-salmon-400 transition-colors">Contact</a>
                    <a href="#" className="hover:text-salmon-400 transition-colors">Instagram</a>
                </div>
                <div className="flex items-center justify-center gap-2 mb-8">
                    <ReactionButton />
                </div>
                <p className="text-xs text-slate-300">© 2024 Douceur & Code. Fait avec React, Tailwind et beaucoup de tendresse.</p>
            </div>
        </footer>
    )
}

interface NavbarProps {
    onNavigate: (view: 'article1' | 'article2' | 'article3' | 'article4' | 'article5' | 'article6' | 'article7' | 'article8' | 'article9' | 'article10' | 'article11' | 'article12' | 'article13' | 'article14' | 'article15' | 'article16' | 'article17' | 'article18' | 'article19' | 'article20' | 'article21' | 'article22' | 'article23' | 'article24') => void;
    currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentView }) => {
    const [menuOpen, setMenuOpen] = useState(false);

    // List of articles reverse ordered for display logic if needed, but explicitly creating the dropdown structure
    const articles = [
        { id: 'article24', title: 'La Magie de l\'Imparfait', isNew: true },
        { id: 'article23', title: 'Le Futur du Web Organique', isNew: true },
        { id: 'article22', title: 'L\'Esthétique de la Lenteur', isNew: true },
        { id: 'article21', title: 'La Connexion Humaine', isNew: true },
        { id: 'article20', title: 'Le Temps Suspendu', isNew: true },
        { id: 'article19', title: 'L\'Écologie de l\'Attention', isNew: true },
        { id: 'article18', title: 'L\'Hygiène Vitale' },
        { id: 'article17', title: 'L\'Écologie Mentale' },
        { id: 'article16', title: 'Bonus : 5 Outils Extra' },
        { id: 'article15', title: 'Boîte à Outils Cognitive' },
        { id: 'article14', title: 'Modèles Mentaux Doux' },
        { id: 'article13', title: 'Ingénierie de la Clarté' },
        { id: 'article12', title: 'L\'Inertie Créative' },
        { id: 'article11', title: 'Synesthésie Digitale' },
        { id: 'article10', title: 'Résilience Douce' },
        { id: 'article9', title: 'Cartographie des Systèmes' },
        { id: 'article8', title: 'Architecture Sereine' },
        { id: 'article7', title: 'Rituels & Ancrages' },
        { id: 'article6', title: 'Écosystème Créatif' },
        { id: 'article5', title: 'Organisation Organique' },
        { id: 'article4', title: 'Architecture Invisible' },
        { id: 'article3', title: 'Design Éthique' },
        { id: 'article2', title: 'Minimalisme Chaleureux' },
        { id: 'article1', title: 'Douceur Numérique' },
    ];

    return (
        <nav className="fixed w-full top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-50">
            <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                <div 
                    onClick={() => onNavigate('article1')}
                    className="font-serif font-bold text-xl text-slate-800 flex items-center gap-2 cursor-pointer"
                >
                    <div className="w-2 h-2 rounded-full bg-salmon-300"></div>
                    Douceur & Code
                </div>
                
                <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
                    <button 
                        onClick={() => onNavigate('article1')}
                        className={`transition-colors hover:text-slate-800`}
                    >
                        Accueil
                    </button>

                    {/* Articles Dropdown */}
                    <div className="relative group">
                        <button 
                            className="flex items-center gap-1 hover:text-slate-800 py-4 transition-colors"
                            onMouseEnter={() => setMenuOpen(true)}
                        >
                            Articles <ChevronDown size={14} />
                        </button>
                        
                        {/* Dropdown Content */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top group-hover:translate-y-0 translate-y-2 max-h-[80vh] overflow-y-auto scrollbar-hide">
                            {articles.map((art) => (
                                <button
                                    key={art.id}
                                    onClick={() => {
                                        onNavigate(art.id as any);
                                        setMenuOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 rounded-lg text-sm mb-1 transition-colors flex items-center justify-between ${
                                        art.isNew 
                                        ? 'bg-salmon-50 text-salmon-600 font-bold border border-salmon-100 hover:bg-salmon-100' 
                                        : 'text-slate-600 hover:bg-slate-50'
                                    } ${currentView === art.id ? 'bg-slate-50 text-slate-900 font-bold' : ''}`}
                                >
                                    {art.title}
                                    {art.isNew && <Star size={12} className="fill-salmon-400 text-salmon-400" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button className="px-4 py-2 bg-slate-800 text-white rounded-full text-xs hover:bg-slate-700 transition-colors">S'abonner</button>
                    <img src="https://picsum.photos/100/100?random=1" alt="Profile" className="w-8 h-8 rounded-full border-2 border-white shadow-sm cursor-pointer hover:scale-105 transition-transform" />
                </div>
                 <div className="md:hidden text-slate-600">
                    <Menu />
                </div>
            </div>
        </nav>
    )
}