import React from 'react'
import { ZenBundleCard, SerenityBooking, FocusPlaylist, KindnessWall, FreebieMagnet } from '../../components/BusinessComponents'
import { BrandArchetypeSelector, ContentCooker, VanityMetricShield, OfferLadder, IdealClientRadar } from '../../components/MarketingComponents'

interface Props { onReadNext: () => void }

const ArticleEcosystemeCreatif: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Écosystème Créatif</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Construire un business qui vous ressemble, avec des outils qui amplifient votre voix sans crier.
    </p>
    <ZenBundleCard />
    <SerenityBooking />
    <FocusPlaylist />
    <KindnessWall />
    <FreebieMagnet />
    <BrandArchetypeSelector />
    <ContentCooker />
    <VanityMetricShield />
    <OfferLadder />
    <IdealClientRadar />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Rituels & Ancrages &rarr;
    </div>
  </article>
)

export default ArticleEcosystemeCreatif
