import React from 'react'
import { SoftBadge, MoodDivider } from '../../components/AtomComponents'
import { AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular } from '../../components/NewInteractiveComponents'
import { AttentionBattery, FocusBubble, DigitalSunset, ScrollOdometer, MindfulBreathing } from '../../components/EcologyComponents'
import { Calendar, Clock, Leaf, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleEcologieAttention: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Écologie</SoftBadge>
        <SoftBadge color="salmon">Attention</SoftBadge>
      </div>
      <div className="text-skysoft-400 mb-4 flex justify-center"><Leaf size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        L'Écologie de{' '}
        <span className="from-skysoft-400 to-salmon-400 bg-gradient-to-r bg-clip-text text-transparent">l'Attention</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 24 Février 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 8 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Notre attention est une ressource finie, tout comme l'eau ou l'air. Comment concevoir des interfaces qui la préservent plutôt que de l'épuiser ? Voici 5 outils pour une écologie numérique.
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">1. La Batterie Cognitive</h2>
    <p>Chaque onglet ouvert, chaque tâche en attente consomme de l'énergie en arrière-plan. Visualisez cette charge pour mieux la gérer.</p>
    <AttentionBattery />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">2. La Bulle de Concentration</h2>
    <p>La concentration est fragile. Protégez-la dans une bulle qui grandit avec le temps, mais qui éclate à la moindre distraction.</p>
    <FocusBubble />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">3. Le Crépuscule Numérique</h2>
    <p>Nos écrans ne devraient pas crier "Midi !" quand il est 22h. Laissez l'interface s'endormir avec vous.</p>
    <DigitalSunset />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">4. L'Odomètre de Défilement</h2>
    <p>Prenez conscience de la distance physique que vos doigts parcourent chaque jour sur le verre froid de votre écran.</p>
    <ScrollOdometer />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">5. Respiration Consciente</h2>
    <p>Avant de répondre à cet e-mail stressant, prenez le temps de synchroniser votre respiration avec cette animation apaisante.</p>
    <MindfulBreathing />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Au Revoir Doux</h2>
    <p>Merci d'avoir exploré ces articles et composants interactifs. Puissent-ils vous inspirer à construire un web (et une vie) plus doux.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">Le Temps Suspendu</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleEcologieAttention
