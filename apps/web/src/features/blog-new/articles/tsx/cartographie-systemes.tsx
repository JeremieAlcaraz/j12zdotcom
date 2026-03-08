import React from 'react'
import { MermaidDiagram, DecisionCompass, ComplexityReducer, FeedbackLoopCircle, LayeredContextMap } from '../../components/SystemComponents'

interface Props { onReadNext: () => void }

const ArticleCartographieSystemes: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Cartographie des Systèmes</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Visualiser la complexité pour mieux la naviguer. Le design systémique au service de la clarté.
    </p>
    <MermaidDiagram
      chart={`
        graph TD
            A[Entrée] --> B{Filtre}
            B -->|Oui| C[Traitement Doux]
            B -->|Non| D[Rejet Bienveillant]
            C --> E[Sortie Calme]
        `}
      title="Flux de Données Serein"
    />
    <DecisionCompass />
    <ComplexityReducer />
    <FeedbackLoopCircle />
    <LayeredContextMap />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Résilience Douce &rarr;
    </div>
  </article>
)

export default ArticleCartographieSystemes
