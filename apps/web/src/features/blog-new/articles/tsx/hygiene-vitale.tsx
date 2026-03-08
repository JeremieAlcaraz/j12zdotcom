import React from 'react'
import { SoftBadge, MoodDivider } from '../../components/AtomComponents'
import { AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular } from '../../components/NewInteractiveComponents'
import { DigitalComposter, SleepWave, NotificationSieve, UnfollowScale, GratitudeSky } from '../../components/EvenMoreTools'
import { Calendar, Clock, Droplets, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleHygieneVitale: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Santé</SoftBadge>
        <SoftBadge color="salmon">Bien-être</SoftBadge>
      </div>
      <div className="text-salmon-300 mb-4 flex justify-center">
        <Droplets size={48} />
      </div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        L'Hygiène Vitale :{' '}
        <span className="from-salmon-400 to-skysoft-400 bg-gradient-to-r bg-clip-text text-transparent">
          Harmoniser
        </span>{' '}
        Corps & Esprit
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 12 Décembre 2024</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 11 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Pour être créatif, il faut être vivant. Ces 5 derniers outils sont dédiés à la machine la plus
      complexe et la plus précieuse de votre business : vous-même.
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">1. Le Composteur d'Idées</h2>
    <p>Toutes les idées ne sont pas faites pour éclore maintenant. Certaines doivent retourner à la terre pour nourrir les prochaines. Ne supprimez pas, compostez.</p>
    <DigitalComposter />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">2. Ondes de Sommeil (90 min)</h2>
    <p>Se réveiller au milieu d'un cycle de sommeil, c'est commencer la journée avec un handicap. Surfez sur les cycles de 90 minutes pour une énergie optimale.</p>
    <SleepWave />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">3. Le Tamis à Notifications</h2>
    <p>Tout ne mérite pas votre attention immédiate. Visualisez le filtrage nécessaire pour ne laisser passer que les pépites d'or de votre vie numérique.</p>
    <NotificationSieve />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">4. La Balance "Valeur vs Bruit"</h2>
    <p>Hésitez-vous à vous désabonner ? Utilisez cette balance émotionnelle. Si un compte vous apporte plus de frustration que d'inspiration, il est temps de lâcher prise.</p>
    <UnfollowScale />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">5. Le Ciel de Gratitude</h2>
    <p>Finissons par la lumière. Chaque petite joie est une étoile. Ne les laissez pas s'éteindre, accrochez-les dans votre ciel pour les nuits plus sombres.</p>
    <GratitudeSky />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Au Revoir Doux</h2>
    <p>Merci d'avoir exploré ces 22 articles et plus de 90 composants interactifs. Puissent-ils vous inspirer à construire un web (et une vie) plus doux.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">L'Écologie de l'Attention</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleHygieneVitale
