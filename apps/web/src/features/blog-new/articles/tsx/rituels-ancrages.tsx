import React from 'react'
import {
  MoonPhaseTracker, AffirmationCard, DailyRitualStack, TeaBrewTimer,
  VisionBoardGrid, JournalPrompt, EnergyAligner, HabitWatercolor,
  WorkModeToggle, BreathingGuide,
} from '../../components/RitualComponents'

interface Props { onReadNext: () => void }

const ArticleRituelsAncrages: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Rituels & Ancrages</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Les habitudes sont les briques de notre vie. Posons-les avec intention et douceur.
    </p>
    <MoonPhaseTracker />
    <AffirmationCard />
    <DailyRitualStack />
    <TeaBrewTimer />
    <VisionBoardGrid />
    <JournalPrompt />
    <EnergyAligner />
    <HabitWatercolor />
    <WorkModeToggle />
    <BreathingGuide />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Architecture Sereine &rarr;
    </div>
  </article>
)

export default ArticleRituelsAncrages
