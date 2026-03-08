import React from 'react'
import { DoubleDiamondProcess, SwissCheeseModel, ImpactEffortPlot, MindsetFlipper, CommitmentStamp } from '../../components/LearningComponents'

interface Props { onReadNext: () => void }

const ArticleModelesMentauxDoux: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Modèles Mentaux Doux</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Des cadres de pensée pour naviguer dans l'incertitude avec confiance.
    </p>
    <DoubleDiamondProcess />
    <SwissCheeseModel />
    <ImpactEffortPlot />
    <MindsetFlipper />
    <CommitmentStamp />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Boîte à Outils Cognitive &rarr;
    </div>
  </article>
)

export default ArticleModelesMentauxDoux
