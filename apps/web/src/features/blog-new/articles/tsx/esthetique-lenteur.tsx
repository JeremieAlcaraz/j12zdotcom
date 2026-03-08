import React from 'react'
import { SoftBadge, InteractiveHighlight, TooltipTerm, StatCircle, MoodDivider } from '../../components/AtomComponents'
import { QuoteCard, ComparisonTable, GlassCard, AuthorBio, BeforeAfterSlider, VerticalStepper } from '../../components/BlockComponents'
import { ScrollProgressCircular, TiltCard } from '../../components/NewInteractiveComponents'
import { Calendar, Clock, Sparkles, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleEsthetiqueLenteur: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Design</SoftBadge>
        <SoftBadge color="salmon">Lenteur</SoftBadge>
      </div>
      <div className="text-skysoft-400 mb-4 flex justify-center"><Sparkles size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        L'Esthétique de la{' '}
        <span className="from-skysoft-400 to-salmon-400 bg-gradient-to-r bg-clip-text text-transparent">Lenteur</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 2 Mai 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 15 min de lecture</span>
        </div>
      </div>
    </header>

    <div className="shadow-skysoft-100/50 group relative mb-16 aspect-video overflow-hidden rounded-[3rem] shadow-xl">
      <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" alt="Slow Living" className="h-full w-full object-cover transition-transform duration-[2s] ease-in-out group-hover:scale-105" />
    </div>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Dans une ère dominée par la gratification instantanée et les micro-interactions frénétiques, l'esthétique de la lenteur émerge comme une nécessité vitale. Ce n'est pas simplement une question de temps de chargement, mais une philosophie de conception qui privilégie la profondeur, la réflexion et la{' '}
      <InteractiveHighlight tooltip="La capacité à être pleinement présent">pleine conscience</InteractiveHighlight>{' '}
      numérique.
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Le Paradoxe de la Vitesse</h2>
    <p>Depuis les débuts du web, la vitesse a été le Saint Graal. Nous avons optimisé chaque octet, minifié chaque script, et déployé des réseaux de diffusion de contenu (CDN) à travers le globe pour gagner quelques millisecondes. Et pourtant, cette course effrénée a un coût psychologique. L'utilisateur est bombardé d'informations à une vitesse qui dépasse sa capacité de traitement émotionnel.</p>
    <p>La lenteur intentionnelle, ou{' '}
      <TooltipTerm term="Friction Positive" definition="L'ajout délibéré de résistance dans une interface pour encourager la réflexion." />
      , n'est pas un défaut technique. C'est un choix de design. C'est la différence entre un fast-food avalé en cinq minutes et un repas gastronomique savouré pendant des heures.
    </p>

    <QuoteCard text="La nature ne se presse pas, et pourtant tout est accompli. Pourquoi nos interfaces devraient-elles nous imposer un rythme que notre biologie rejette ?" author="Lao Tseu (Revisité)" />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">L'Impact Visuel de la Transition</h2>
    <p>Observez comment une transition douce peut transformer la perception d'une image. Le glissement progressif d'un état à un autre permet à l'œil de s'adapter et au cerveau d'assimiler le changement sans déclencher de réponse de stress.</p>

    <BeforeAfterSlider
      beforeImg="https://images.unsplash.com/photo-1518495973542-4542c06a5843?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
      afterImg="https://images.unsplash.com/photo-1518495973542-4542c06a5843?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80&blur=10"
    />

    <p className="mt-8">Cette douceur visuelle s'accompagne souvent d'une palette de couleurs désaturées. Les couleurs vives crient pour attirer l'attention, tandis que les pastels murmurent.</p>

    <div className="my-12 flex flex-col justify-center gap-8 md:flex-row">
      <StatCircle value="-40%" label="Fatigue Visuelle" />
      <StatCircle value="+25%" label="Temps de Rétention" />
      <StatCircle value="90%" label="Sentiment de Calme" />
    </div>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Mosaïque de la Sérénité (Grille 4x4)</h2>
    <p>La répétition de motifs doux et de coins arrondis crée un rythme visuel apaisant. Voici une exploration visuelle de textures et de moments capturés, organisés dans une grille stricte mais aux bords adoucis.</p>

    <div className="my-12 grid grid-cols-2 gap-4 md:grid-cols-4">
      {Array.from({ length: 16 }).map((_, i) => (
        <div key={i} className="group relative aspect-square overflow-hidden rounded-2xl shadow-sm">
          <img src={`https://picsum.photos/seed/${i + 200}/400/400?blur=2`} alt={`Texture ${i}`} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" />
          <div className="bg-salmon-200/20 absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100"></div>
        </div>
      ))}
    </div>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Repenser les Composants Standards</h2>
    <p>Même les éléments les plus basiques d'une interface peuvent être repensés à travers le prisme de la lenteur.</p>

    <ComparisonTable rows={[
      { feature: 'Chargement', oldWay: 'Spinners frénétiques', newWay: 'Squelettes doux (SkeletonSoft)' },
      { feature: 'Boutons', oldWay: 'Changement de couleur instantané', newWay: 'Transitions de 400ms (Ease-out)' },
      { feature: 'Typographie', oldWay: 'Densité maximale, sans-serif pur', newWay: 'Espacement généreux, touches de serif' },
      { feature: 'Notifications', oldWay: 'Pop-ups rouges intrusifs', newWay: "Toasts subtils en bas de l'écran" },
    ]} />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">La Symphonie du Silence</h2>
    <p>L'espace blanc est le silence de la conception visuelle. Tout comme la musique a besoin de silence entre les notes pour créer une mélodie, une interface a besoin d'espace pour que le contenu puisse respirer. Ne craignez pas le vide ; célébrez-le.</p>

    <GlassCard word="Horror Vacui" def="La peur du vide. En design, c'est la tendance à remplir chaque espace disponible avec de l'information. L'esthétique de la lenteur est l'antidote à l'horror vacui." />

    <p className="mt-8">En conclusion, concevoir pour la lenteur est un acte de rébellion bienveillante. C'est choisir de respecter le système nerveux de l'utilisateur plutôt que d'optimiser uniquement pour les métriques d'engagement à court terme. C'est construire un web où l'on a envie de s'attarder, non pas par addiction, mais par confort.</p>

    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">Le Futur du Web Organique</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleEsthetiqueLenteur
