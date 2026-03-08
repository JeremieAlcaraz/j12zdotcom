import React from 'react'
import { ColorPiano, TextureFeeler, AromaDiffuser, TasteShaper, HapticLab } from '../../components/SensoryComponents'
import { NotificationToast, ConfettiButton, AccordionGallery, TypingIndicator } from '../../components/NewInteractiveComponents'

interface Props { onReadNext: () => void }

const ArticleSynesthesieDigitale: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <h1 className="mb-8 font-serif text-4xl font-bold">Synesthésie Digitale</h1>
    <p className="lead mb-8 font-serif text-xl leading-relaxed text-slate-500">
      Éveiller les sens à travers l'écran. Voir la musique, toucher la lumière.
    </p>
    <ColorPiano />
    <TextureFeeler />
    <AromaDiffuser />
    <TasteShaper />
    <HapticLab />
    <div className="my-8 grid grid-cols-2 gap-4">
      <NotificationToast />
      <ConfettiButton />
    </div>
    <AccordionGallery />
    <TypingIndicator />
    <div onClick={onReadNext} className="text-salmon-400 mt-12 cursor-pointer text-center font-bold hover:underline">
      Continuer vers L'Inertie Créative &rarr;
    </div>
  </article>
)

export default ArticleSynesthesieDigitale
