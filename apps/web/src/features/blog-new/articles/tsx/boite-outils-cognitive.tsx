import React from 'react'
import {
  SalamiSlicer, NoGenerator, EisenhowerMatrix, Flywheel, BrainDump,
  InputOutputScale, FiveWhysExcavator, ForgettingCurve, PromiseJar, DecisionTree,
} from '../../components/ToolboxComponents'
import {
  NurtureSequence, SlowSocialPost, PartnershipHandshake, EthicalSalesChecklist, GratitudeReceipt,
} from '../../components/MarketingComponents'

interface Props { onReadNext: () => void }

const ArticleBoiteOutilsCognitive: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Boîte à Outils Cognitive</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Des utilitaires pour l'esprit et le cœur.
    </p>
    <SalamiSlicer />
    <NoGenerator />
    <EisenhowerMatrix />
    <Flywheel />
    <BrainDump />
    <InputOutputScale />
    <FiveWhysExcavator />
    <ForgettingCurve />
    <PromiseJar />
    <DecisionTree />
    <NurtureSequence />
    <SlowSocialPost />
    <PartnershipHandshake />
    <EthicalSalesChecklist />
    <GratitudeReceipt />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Bonus : 5 Outils Extra &rarr;
    </div>
  </article>
)

export default ArticleBoiteOutilsCognitive
