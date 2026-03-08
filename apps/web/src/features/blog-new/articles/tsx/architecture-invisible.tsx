import React from 'react'
import { NeoMondrian, BlendModeStudy, EditorialSpread, DepthStack, RhythmScale } from '../../components/VisualComponents'

interface Props { onReadNext: () => void }

const ArticleArchitectureInvisible: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Architecture Invisible</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      La structure qui ne se voit pas mais qui se ressent. L'harmonie visuelle est une science.
    </p>
    <NeoMondrian />
    <BlendModeStudy />
    <EditorialSpread />
    <DepthStack />
    <RhythmScale />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Organisation Organique &rarr;
    </div>
  </article>
)

export default ArticleArchitectureInvisible
