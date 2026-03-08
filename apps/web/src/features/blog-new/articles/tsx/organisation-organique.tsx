import React from 'react'
import { DailyEnergyFlow, CourseModulePath, DigitalAssetShowcase, PodcastMiniPlayer, GentlePricingCard } from '../../components/ProductivityComponents'
import { SoundBoard, ImageReveal, CursorFollower } from '../../components/NewInteractiveComponents'

interface Props { onReadNext: () => void }

const ArticleOrganisationOrganique: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Organisation Organique</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Votre productivité ne doit pas être une machine, mais un jardin. Suivez votre flux naturel.
    </p>
    <DailyEnergyFlow />
    <CourseModulePath />
    <DigitalAssetShowcase />
    <PodcastMiniPlayer />
    <GentlePricingCard />
    <SoundBoard />
    <ImageReveal />
    <CursorFollower />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Écosystème Créatif &rarr;
    </div>
  </article>
)

export default ArticleOrganisationOrganique
