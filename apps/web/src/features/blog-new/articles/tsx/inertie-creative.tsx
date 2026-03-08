import React from 'react'
import { SlowStartButton, RiverFlowKanban, BenefitSlider, MicroStepLadder, DecisionFunnel } from '../../components/MomentumComponents'

interface Props { onReadNext: () => void }

const ArticleInertieCreative: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">L'Inertie Créative</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Le plus dur est de commencer. Voici des outils pour lancer la machine sans forcer.
    </p>
    <SlowStartButton label="Démarrer en douceur" />
    <RiverFlowKanban />
    <BenefitSlider />
    <MicroStepLadder />
    <DecisionFunnel />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Ingénierie de la Clarté &rarr;
    </div>
  </article>
)

export default ArticleInertieCreative
