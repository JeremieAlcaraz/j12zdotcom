import React from 'react'
import { SoftBadge, MoodDivider } from '../../components/AtomComponents'
import { AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular } from '../../components/NewInteractiveComponents'
import { WabiSabiButton, DigitalKintsugi, WatercolorTrail, DriftingThoughts, ImperfectGrid } from '../../components/WabiSabiComponents'
import { Calendar, Clock, Wind, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleMagieImparfait: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="salmon">Wabi-Sabi</SoftBadge>
        <SoftBadge color="sky">Numérique</SoftBadge>
      </div>
      <div className="mb-4 flex justify-center text-amber-500"><Wind size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        La Magie de{' '}
        <span className="to-salmon-400 bg-gradient-to-r from-amber-500 bg-clip-text text-transparent">l'Imparfait</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 12 Septembre 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 11 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Le Wabi-Sabi est un concept esthétique japonais célébrant l'imperfection, l'impermanence et l'inachèvement. Et si nous appliquions cette philosophie à nos interfaces, traditionnellement obsédées par la symétrie et la perfection au pixel près ?
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">1. Le Bouton Organique</h2>
    <p>Un bouton n'a pas besoin d'être un rectangle parfait. En introduisant une légère asymétrie qui change à chaque interaction, l'élément devient vivant et unique.</p>
    <WabiSabiButton />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">2. Le Kintsugi Numérique</h2>
    <p>Le Kintsugi est l'art de réparer les objets brisés avec de l'or, soulignant la faille plutôt que de la cacher. Une erreur 404 ou un état vide peut devenir une opportunité de beauté.</p>
    <DigitalKintsugi />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">3. La Traînée d'Aquarelle</h2>
    <p>L'éphémère a son propre charme. Laisser une trace douce et colorée qui s'estompe lentement rappelle la fluidité de l'eau et la nature passagère de nos actions numériques.</p>
    <WatercolorTrail />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">4. Les Pensées Flottantes</h2>
    <p>Toutes nos saisies ne doivent pas être gravées dans le marbre d'une base de données. Parfois, écrire pour voir les mots s'envoler est plus libérateur que de les sauvegarder.</p>
    <DriftingThoughts />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">5. La Grille Imparfaite</h2>
    <p>La perfection des grilles CSS peut sembler stérile. En introduisant des rotations subtiles et des formes organiques, nous recréons la chaleur d'un album photo fait main.</p>
    <ImperfectGrid />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Conclusion : Célébrer l'Humain</h2>
    <p>L'imperfection est la signature de l'humain. En l'intégrant dans nos designs, nous rappelons à nos utilisateurs qu'il y a des personnes derrière l'écran, avec leurs failles, leur créativité et leur chaleur.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Cycle Infini</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">Retour au début</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleMagieImparfait
