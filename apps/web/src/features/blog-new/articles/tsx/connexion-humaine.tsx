import React from 'react'
import { SoftBadge, MoodDivider } from '../../components/AtomComponents'
import { AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular } from '../../components/NewInteractiveComponents'
import { ActiveListening, DigitalWarmth, SharedPresence, KindnessRipple, EmpathyBridge } from '../../components/ConnectionComponents'
import { Calendar, Clock, Network, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleConnexionHumaine: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Connexion</SoftBadge>
        <SoftBadge color="salmon">Empathie</SoftBadge>
      </div>
      <div className="mb-4 flex justify-center text-purple-400"><Network size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        La Connexion{' '}
        <span className="to-salmon-400 bg-gradient-to-r from-purple-400 bg-clip-text text-transparent">Humaine</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 15 Avril 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 10 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Derrière chaque écran se trouve un être humain. Comment concevoir des interfaces qui favorisent l'empathie, la chaleur et la véritable connexion plutôt que la simple transaction ?
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">1. L'Écoute Active</h2>
    <p>Dans nos conversations numériques, nous écrivons souvent notre réponse avant même que l'autre n'ait terminé. Une interface peut nous encourager à simplement écouter.</p>
    <ActiveListening />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">2. La Chaleur Numérique</h2>
    <p>Le ton d'une interface (son "Tone of Voice") se ressent autant qu'il se lit. Voyez comment la forme et le fond peuvent réchauffer un simple message d'erreur.</p>
    <DigitalWarmth />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">3. La Présence Partagée</h2>
    <p>Parfois, nous n'avons pas besoin de parler. Nous avons juste besoin de savoir que nous ne sommes pas seuls dans l'immensité du réseau.</p>
    <SharedPresence />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">4. L'Onde de Bienveillance</h2>
    <p>Un petit geste peut avoir de grandes répercussions. Visualisez l'impact d'une action positive dans un espace partagé.</p>
    <KindnessRipple />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">5. Le Pont d'Empathie</h2>
    <p>L'empathie n'est pas un état, c'est un mouvement. C'est l'effort conscient de rapprocher son point de vue de celui de l'autre jusqu'à trouver un terrain d'entente.</p>
    <EmpathyBridge />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Au Revoir Doux</h2>
    <p>Merci d'avoir exploré ces concepts avec nous. Que vos créations numériques soient toujours empreintes d'humanité et de chaleur.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">L'Esthétique de la Lenteur</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleConnexionHumaine
