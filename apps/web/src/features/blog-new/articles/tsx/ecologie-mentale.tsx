import React from 'react'
import { WorryShredder, ParetoProgressBar, RealityCheckGrid, SilencePlayer, SocialBattery } from '../../components/MoreTools'

interface Props { onReadNext: () => void }

const ArticleEcologieMentale: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">L'Écologie Mentale</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Préserver son espace intérieur comme une forêt sacrée.
    </p>
    <WorryShredder />
    <ParetoProgressBar />
    <RealityCheckGrid />
    <SilencePlayer />
    <SocialBattery />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers L'Hygiène Vitale &rarr;
    </div>
  </article>
)

export default ArticleEcologieMentale
