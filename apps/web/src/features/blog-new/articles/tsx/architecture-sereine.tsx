import React from 'react'
import {
  FoundationBricks, ServiceMenuCard, BlueprintMap, ToolboxTray,
  IncomeStreamFountain, ClientPathGame, ArchiveDrawer, MoodBoardCollage,
  MaintenanceLog, KeyRingAccess,
} from '../../components/ArchitectureComponents'

interface Props { onReadNext: () => void }

const ArticleArchitectureSereine: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Architecture Sereine</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Bâtir des fondations solides pour que l'esprit puisse vagabonder sans se perdre.
    </p>
    <FoundationBricks />
    <ServiceMenuCard />
    <BlueprintMap />
    <ToolboxTray />
    <IncomeStreamFountain />
    <ClientPathGame />
    <ArchiveDrawer />
    <MoodBoardCollage />
    <MaintenanceLog />
    <KeyRingAccess />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers Cartographie des Systèmes &rarr;
    </div>
  </article>
)

export default ArticleArchitectureSereine
