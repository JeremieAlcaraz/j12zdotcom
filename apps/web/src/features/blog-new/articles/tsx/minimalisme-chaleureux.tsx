import React from 'react'
import {
  SoftColorPalette,
  FontPlayground,
  SoftSwitch,
  GlassModal,
  SkeletonSoft,
  MagneticButton,
  TiltCard,
  WaveDivider,
} from '../../components/NewInteractiveComponents'

interface Props {
  onReadNext: () => void
}

const ArticleMinimalismeChaleureux: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Minimalisme Chaleureux</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Moins, c'est mieux. Mais moins ne veut pas dire froid. Explorez comment l'interactivité douce
      peut réchauffer l'expérience.
    </p>
    <SoftColorPalette />
    <FontPlayground />
    <SoftSwitch />
    <GlassModal />
    <SkeletonSoft />
    <div className="flex justify-center gap-4">
      <MagneticButton text="Attraction" />
    </div>
    <TiltCard />
    <WaveDivider />
    <div
      onClick={onReadNext}
      className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline"
    >
      Continuer vers Design Éthique &rarr;
    </div>
  </article>
)

export default ArticleMinimalismeChaleureux
