import React from 'react'
import { SoftBadge, MoodDivider } from '../../components/AtomComponents'
import { AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular } from '../../components/NewInteractiveComponents'
import { HourglassLoader, PatienceButton, MemoryFader, SlowRevealImage, TimeCapsule } from '../../components/TimeComponents'
import { Calendar, Clock, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleTemplsSuspendu: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Temps</SoftBadge>
        <SoftBadge color="salmon">Patience</SoftBadge>
      </div>
      <div className="mb-4 flex justify-center text-amber-400"><Clock size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        Le Temps{' '}
        <span className="to-salmon-400 bg-gradient-to-r from-amber-400 bg-clip-text text-transparent">Suspendu</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 10 Mars 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 9 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Dans un monde obsédé par la vitesse et l'immédiateté, la lenteur devient un luxe. Et si nous concevions des interfaces qui nous invitent à ralentir, à respirer, et à agir avec intention ?
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">1. Le Sablier Numérique</h2>
    <p>L'attente n'est pas toujours un défaut de performance. Parfois, c'est une opportunité de pause. Un chargement assumé et esthétique peut devenir un moment de calme.</p>
    <HourglassLoader />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">2. Le Bouton de Patience</h2>
    <p>Combien d'actions regrettons-nous d'avoir cliquées trop vite ? Exiger de maintenir un bouton enfoncé pendant quelques secondes force la réflexion et prévient l'impulsivité.</p>
    <PatienceButton />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">3. L'Encre Éphémère</h2>
    <p>Nous avons peur du vide et de l'oubli. Écrire sans laisser de trace permet de libérer la pensée sans la pression de la perfection ou de la permanence.</p>
    <MemoryFader />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">4. La Révélation Lente</h2>
    <p>L'immédiateté tue le désir. Une image qui se dévoile lentement demande de l'attention et récompense la patience par la beauté.</p>
    <SlowRevealImage />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">5. La Capsule Temporelle</h2>
    <p>Différer la gratification est l'une des compétences les plus difficiles à maîtriser. Une capsule temporelle nous apprend à attendre pour recevoir.</p>
    <TimeCapsule />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Au Revoir Doux</h2>
    <p>Merci d'avoir pris le temps de ralentir avec nous. Que ces outils vous inspirent à créer des espaces numériques où le temps n'est plus un ennemi, mais un allié.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">Connexion Humaine</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleTemplsSuspendu
