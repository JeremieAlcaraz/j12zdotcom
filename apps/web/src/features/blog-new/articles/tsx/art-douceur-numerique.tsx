import React from 'react'
import {
  SoftBadge,
  InteractiveHighlight,
  AudioSnippet,
  TooltipTerm,
  MoodDivider,
  StatCircle,
  BreathingCircle,
  TypewriterText,
  ZenCheckpoint,
} from '../../components/AtomComponents'
import {
  QuoteCard,
  InfoAccordion,
  ComparisonTable,
  ProductCard,
  KeyTakeawayList,
  GalleryGrid,
  AuthorBio,
  SoftCodeBlock,
  BeforeAfterSlider,
  VerticalStepper,
  MoodSlider,
  SentimentPoll,
  GlassCard,
} from '../../components/BlockComponents'
import { Calendar, Clock, Feather, ArrowRight } from 'lucide-react'

interface Props {
  onReadNext: () => void
}

const ArticleArtDouceurNumerique: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="salmon">Lifestyle</SoftBadge>
        <SoftBadge color="sky">Design</SoftBadge>
      </div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        L'Art de la{' '}
        <span className="from-salmon-300 to-salmon-400 bg-gradient-to-r bg-clip-text text-transparent">
          Douceur
        </span>{' '}
        Numérique
      </h1>

      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img
            src="https://picsum.photos/100/100?grayscale"
            alt="Author"
            className="h-8 w-8 rounded-full border border-white"
          />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Calendar size={14} /> 14 Octobre 2023
          </span>
          <span className="flex items-center gap-1">
            <Clock size={14} /> 15 min de lecture
          </span>
        </div>
      </div>
    </header>

    <div className="shadow-salmon-100/50 group relative mb-16 aspect-video overflow-hidden rounded-[3rem] shadow-xl">
      <img
        src="https://picsum.photos/1200/800"
        alt="Soft Aesthetic Desk"
        className="h-full w-full object-cover transition-transform duration-[1.5s] ease-in-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
    </div>

    <div className="mb-8 flex items-start gap-4">
      <Feather className="text-salmon-300 mt-1 h-12 w-12 flex-shrink-0" />
      <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
        Dans un monde numérique saturé de notifications urgentes et de contrastes violents, choisir
        la douceur n'est pas une faiblesse. C'est une rébellion silencieuse. C'est le{' '}
        <TypewriterText text="Slow Web" />.
      </p>
    </div>

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      Introduction : La quête du calme
    </h2>
    <p>
      Imaginez entrer dans une pièce aux murs blancs cassés, où une musique lo-fi joue doucement.
      C'est ce que nous cherchons à recréer numériquement. L'utilisateur moyen scrolle l'équivalent
      de la hauteur de la Tour Eiffel chaque jour. Notre responsabilité, en tant que créateurs, est
      de transformer cette ascension vertigineuse en une promenade de santé.
    </p>
    <p>
      C'est ici qu'intervient le concept d'
      <InteractiveHighlight tooltip="Une approche centrée sur le bien-être émotionnel">
        UI Bienveillante
      </InteractiveHighlight>
      . Ce n'est pas seulement une question d'esthétique, c'est une question de santé mentale.
    </p>

    <AudioSnippet title="Ambiance Sonore : Matin Calme" duration="02:34" />

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      1. Le Code qui Caresse
    </h2>
    <p>
      On pense souvent que le "soft design" est purement visuel. Mais il commence dans le code. Un
      code propre, sémantique, qui charge rapidement, est une forme de respect envers l'utilisateur.
      C'est la politesse du web.
    </p>
    <p>
      Observez la différence entre une approche brutale et une approche douce dans l'implémentation
      d'un bouton. La transition n'est pas un détail, c'est la respiration de l'interface.
    </p>

    <SoftCodeBlock
      language="css"
      code={`.button-soft {
  background-color: #FFD1D5; /* Salmon 200 */
  border-radius: 9999px;
  padding: 0.75rem 1.5rem;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 14px 0 rgba(255, 209, 213, 0.39);
}

.button-soft:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 209, 213, 0.23);
}`}
    />

    <p>
      La propriété <code>cubic-bezier</code> est ici essentielle. Elle imite la physique du monde
      réel. Rien dans la nature ne démarre ou ne s'arrête instantanément. Tout a une inertie.
    </p>

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      2. L'Impact Visuel : Avant et Après
    </h2>
    <p>
      Passer d'un design utilitaire "Hard" à un design "Soft" ne demande pas de tout reconstruire,
      mais de repenser les finitions. Regardez comment l'arrondissement des angles et
      l'adoucissement des ombres changent radicalement la perception d'une image.
    </p>

    <BeforeAfterSlider
      beforeImg="https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
      afterImg="https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80&blur=2"
    />

    <p className="mt-2 text-center text-xs text-slate-400">
      Le flou et la désaturation (à droite) créent une distance cognitive apaisante.
    </p>

    <div className="my-12">
      <GalleryGrid
        images={[
          'https://images.unsplash.com/photo-1517816428104-797678c7cf0c?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
        ]}
      />
    </div>

    <p>
      Fusce tincidunt, nisl eget{' '}
      <TooltipTerm term="hygge" definition="Concept danois de bien-être et de convivialité." />{' '}
      consequat, odio nisl risus, et scelerisque arcu nibh. C'est l'accumulation de ces détails qui
      crée une atmosphère.
    </p>

    <QuoteCard
      text="Le design ne doit pas seulement être fonctionnel, il doit être une caresse pour les yeux et l'esprit. Chaque pixel doit avoir une intention de bienveillance."
      author="Sophie T."
    />

    <ZenCheckpoint />

    <h3 className="mb-4 mt-8 font-serif text-2xl font-bold text-slate-700">
      L'impact psychologique des couleurs pastel
    </h3>
    <p>
      Pourquoi le "Millennial Pink" ou le "Gen Z Green" sont-ils omniprésents ? Parce qu'ils sont
      pauvres en saturation. Une couleur très saturée demande au cerveau de traiter un signal fort,
      comme une alerte. Les pastels disent à notre système limbique : "Il n'y a pas de danger ici".
    </p>

    <GlassCard
      word="Psychologie des Couleurs"
      def="L'utilisation de teintes à faible longueur d'onde (bleus, verts) et faible saturation réduit la pression artérielle et le rythme cardiaque."
    />

    <div className="my-12 flex flex-col justify-center gap-8 md:flex-row">
      <StatCircle value="85%" label="Réduction du stress" />
      <StatCircle value="3x" label="Plus d'engagement" />
    </div>

    <ComparisonTable
      rows={[
        { feature: 'Typographie', oldWay: 'Noir Pur (#000000)', newWay: 'Gris Ardoise (#4A4A4A)' },
        { feature: 'Bords', oldWay: 'Angles droits vifs', newWay: 'Arrondis XL (2rem)' },
        { feature: 'Ombres', oldWay: 'Noires et dures', newWay: 'Colorées et diffuses' },
        { feature: 'Mouvements', oldWay: 'Linéaires (Linear)', newWay: 'Organiques (Ease-Out)' },
      ]}
    />

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      3. La Narration Interactive
    </h2>
    <p>
      Une interface douce ne vous jette pas l'information au visage. Elle vous la raconte, étape par
      étape. C'est ce qu'on appelle le "Progressive Disclosure".
    </p>

    <VerticalStepper
      steps={[
        {
          title: 'Amorce (Trigger)',
          desc: "L'élément attire l'attention par un mouvement subtil ou une couleur douce.",
        },
        { title: 'Action', desc: "L'utilisateur interagit avec un effort minimal (loi de Fitts)." },
        {
          title: 'Feedback',
          desc: 'Le système répond immédiatement par une validation visuelle ou haptique satisfaisante.',
        },
        { title: 'Récompense', desc: "Le sentiment d'accomplissement ou de plaisir esthétique." },
      ]}
    />

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      4. Respirer avec l'Interface
    </h2>
    <p>
      Et si votre site web aidait réellement l'utilisateur à se détendre ? Nous expérimentons avec
      des animations synchronisées sur le rythme respiratoire humain moyen (environ 12 à 20 cycles
      par minute au repos).
    </p>

    <BreathingCircle />

    <p>
      Regardez le cercle ci-dessus. Il ne fait rien d'autre qu'exister, mais son rythme influence le
      vôtre. C'est du biomimétisme appliqué à l'UI.
    </p>

    <div className="my-8 space-y-2">
      <InfoAccordion
        title="Pourquoi le micro-mouvement est-il vital ?"
        content="Le mouvement apporte de la vie. Un monde statique semble mort et artificiel. Un bouton qui respire invite au clic sans crier 'CLIQUEZ-MOI'."
      />
      <InfoAccordion
        title="L'importance du silence visuel"
        content="L'espace blanc (ou crème, pour être plus doux) est aussi important que le contenu. Il permet à l'œil de se reposer entre deux informations, réduisant la charge cognitive."
      />
      <InfoAccordion
        title="Accessibilité et Contraste"
        content="Douceur ne veut pas dire illisible. Il faut maintenir un ratio de contraste WCAG AA minimum, même avec des couleurs pastels. C'est le défi technique principal."
      />
    </div>

    <MoodSlider />

    <ProductCard
      name="Kit UI Douceur™"
      description="Notre collection exclusive de composants React pour apaiser vos utilisateurs instantanément. Inclut le 'Breathing Button' et le 'Zen Modal'."
      price="49€"
      image="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    />

    <h2 className="mb-6 mt-12 font-serif text-3xl font-bold text-slate-800">
      Conclusion : Vers un Web plus humain
    </h2>
    <p>
      Adopter la douceur numérique, c'est refuser que la technologie soit une source d'anxiété.
      C'est construire des refuges virtuels.
    </p>
    <p>
      Nous avons le pouvoir de changer l'humeur de quelqu'un simplement par la façon dont nous
      faisons apparaître une modale ou dont nous rédigeons un message d'erreur (ce que nous
      préférons appeler un "message d'orientation").
    </p>

    <SentimentPoll />

    <KeyTakeawayList
      points={[
        'Privilégier les contrastes doux mais accessibles (WCAG).',
        'Utiliser des animations organiques (ease-out, spring physics).',
        'Laisser respirer le contenu avec des marges généreuses.',
        "Penser l'interface comme un lieu de repos, pas un panneau publicitaire.",
      ]}
    />

    <MoodDivider />
    <AuthorBio />

    <div
      className="from-cream-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center"
      onClick={onReadNext}
    >
      <p className="text-salmon-400 mb-2 text-xs font-bold uppercase tracking-widest">
        Article Suivant
      </p>
      <h3 className="group-hover:text-salmon-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">
        Le Minimalisme Chaleureux : L'émotion par le vide
      </h3>
      <div className="group-hover:bg-salmon-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleArtDouceurNumerique
