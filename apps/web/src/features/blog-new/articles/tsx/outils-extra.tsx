import React from 'react'
import { PomodoroPetals, PerspectiveGlass, UnsubSwipe, ExpectationBalloon, EmpathyTranslator } from '../../components/ExtraTools'

interface Props { onReadNext: () => void }

const ArticleOutilsExtra: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">5 Outils Extra : Aller Plus Loin</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Encore plus de douceur pour votre quotidien numérique.
    </p>
    <PomodoroPetals />
    <PerspectiveGlass />
    <UnsubSwipe />
    <ExpectationBalloon />
    <EmpathyTranslator />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers L'Écologie Mentale &rarr;
    </div>
  </article>
)

export default ArticleOutilsExtra
