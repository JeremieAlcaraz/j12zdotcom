import React from 'react'
import { ConceptConstellation, SignalTuner, LogicGateFlow, ZettelkastenDrawer, EntropySlider } from '../../components/StructuralComponents'

interface Props { onReadNext: () => void }

const ArticleIngenierieclarte: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Ingénierie de la Clarté</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Structurer le chaos pour faire émerger le sens. Connecter les étoiles.
    </p>
    <ConceptConstellation />
    <SignalTuner />
    <LogicGateFlow />
    <ZettelkastenDrawer />
    <EntropySlider />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Modèles Mentaux Doux &rarr;
    </div>
  </article>
)

export default ArticleIngenierieclarte
