import React from 'react'
import { KintsugiCard, BambooGrowthChart, ErrorReframer, ElasticMindset, PerspectiveShifter } from '../../components/ResilienceComponents'

interface Props { onReadNext: () => void }

const ArticleResilienceDouce: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Résilience Douce</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Accepter l'imperfection, réparer les failles avec de l'or, et grandir à son propre rythme.
    </p>
    <KintsugiCard />
    <BambooGrowthChart />
    <ErrorReframer />
    <ElasticMindset />
    <PerspectiveShifter />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Synesthésie Digitale &rarr;
    </div>
  </article>
)

export default ArticleResilienceDouce
