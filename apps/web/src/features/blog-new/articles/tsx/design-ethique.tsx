import React from 'react'
import {
  ConsentSlider,
  NoiseCancelingSwitch,
  DigitalGardenPlant,
  PatternTransformer,
  TimeWellSpentGauge,
} from '../../components/EthicalComponents'

interface Props { onReadNext: () => void }

const ArticleDesignEthique: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Design Éthique</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Respecter l'utilisateur, c'est respecter son temps, ses données et son attention.
    </p>
    <ConsentSlider />
    <NoiseCancelingSwitch />
    <DigitalGardenPlant />
    <PatternTransformer />
    <TimeWellSpentGauge />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Architecture Invisible &rarr;
    </div>
  </article>
)

export default ArticleDesignEthique
