import React from 'react'
import { SoftBadge, InteractiveHighlight, MoodDivider } from '../../components/AtomComponents'
import { VerticalStepper, KeyTakeawayList, NewsletterBox, AuthorBio } from '../../components/BlockComponents'
import { ScrollProgressCircular, ImageReveal, AccordionGallery, TiltCard, ConfettiButton, GentleChart } from '../../components/NewInteractiveComponents'
import { Calendar, Clock, Sprout, ArrowRight } from 'lucide-react'

interface Props { onReadNext: () => void }

const ArticleFuturWebOrganique: React.FC<Props> = ({ onReadNext }) => (
  <article className="prose prose-slate prose-lg md:prose-xl animate-fade-in mx-auto max-w-none">
    <ScrollProgressCircular />

    <header className="mb-16 text-center">
      <div className="mb-6 flex items-center justify-center gap-3">
        <SoftBadge color="sky">Futur</SoftBadge>
        <SoftBadge color="salmon">Organique</SoftBadge>
      </div>
      <div className="text-skysoft-500 mb-4 flex justify-center"><Sprout size={48} /></div>
      <h1 className="mb-8 font-serif text-4xl font-bold leading-tight text-slate-800 md:text-6xl">
        Le Futur du Web{' '}
        <span className="from-skysoft-500 bg-gradient-to-r to-green-400 bg-clip-text text-transparent">Organique</span>
      </h1>
      <div className="flex flex-col items-center justify-center gap-6 text-sm text-slate-400 md:flex-row">
        <div className="flex items-center gap-2">
          <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="h-8 w-8 rounded-full border border-white" />
          <span className="font-medium text-slate-600">Léa Doucet</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Calendar size={14} /> 18 Juin 2026</span>
          <span className="flex items-center gap-1"><Clock size={14} /> 12 min de lecture</span>
        </div>
      </div>
    </header>

    <p className="lead font-serif text-xl leading-relaxed text-slate-500 md:text-2xl">
      Nous avons passé des décennies à construire des interfaces qui ressemblent à des machines : rigides, carrées, binaires. Le prochain grand saut paradigmatique du design numérique ne sera pas technologique, il sera biologique. Bienvenue dans l'ère du web organique.
    </p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">L'Inspiration Biomimétique</h2>
    <p>Le biomimétisme consiste à s'inspirer des formes, des matières, des propriétés et des fonctions du vivant. Appliqué à l'interface utilisateur, cela signifie créer des expériences qui semblent croître, respirer et s'adapter à leur environnement, tout comme une plante s'oriente vers la lumière.</p>

    <ImageReveal />
    <p className="mt-2 text-center text-xs text-slate-400">Passez votre souris pour révéler la clarté sous le brouillard.</p>

    <p className="mt-8">Les interfaces organiques rejettent la tyrannie du pixel parfait au profit de la fluidité. Elles utilisent des algorithmes génératifs pour créer des motifs uniques pour chaque utilisateur, reflétant la diversité infinie de la nature.</p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">L'Évolution des Composants</h2>
    <p>Comment cette philosophie se traduit-elle concrètement dans nos bibliothèques de composants ? Au lieu de menus déroulants stricts, nous pouvons utiliser des structures qui se déploient doucement.</p>

    <div className="my-12"><AccordionGallery /></div>

    <p>Cette galerie en accordéon n'est pas seulement un moyen de gagner de la place ; c'est une interaction tactile qui rappelle le fait de feuilleter un livre ou d'écarter des branches pour voir ce qui se cache derrière.</p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Données et Sensibilité</h2>
    <p>Même la visualisation de données, traditionnellement le domaine le plus froid et mathématique du design, peut être adoucie.</p>
    <GentleChart />
    <p className="mt-8">Les courbes de Bézier remplacent les lignes brisées. Les dégradés subtils remplacent les aplats de couleur. La donnée devient un paysage vallonné plutôt qu'un gratte-ciel de béton.</p>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Le Cycle de Vie d'une Interaction</h2>
    <p>Dans un web organique, les interactions ont un cycle de vie. Elles naissent, s'épanouissent et se dissipent.</p>

    <VerticalStepper steps={[
      { title: 'Émergence', desc: "L'élément apparaît doucement, souvent avec un effet d'échelle (scale) et de fondu (fade)." },
      { title: 'Épanouissement', desc: "L'élément atteint sa forme finale, prêt à interagir, avec une légère animation de respiration." },
      { title: 'Réaction', desc: "Au survol ou au clic, l'élément répond de manière élastique, imitant la tension superficielle de l'eau." },
      { title: 'Dissipation', desc: "Une fois l'action terminée, l'élément se fond dans le décor, laissant l'espace propre." },
    ]} />

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">L'Illusion de la Physicalité</h2>
    <p>Pour que le numérique semble naturel, il doit emprunter des indices au monde physique.</p>
    <div className="my-12 flex justify-center"><TiltCard /></div>

    <h2 className="mb-6 mt-16 font-serif text-3xl font-bold text-slate-800">Conclusion : Cultiver notre Jardin Numérique</h2>
    <p>Le web organique n'est pas une tendance passagère ; c'est une maturation de notre relation avec la technologie. Nous passons d'une ère de construction industrielle à une ère de culture numérique. Nous ne sommes plus seulement des ingénieurs, nous sommes des jardiniers.</p>

    <KeyTakeawayList points={[
      "S'inspirer des formes et des rythmes de la nature (biomimétisme).",
      'Remplacer les transitions abruptes par des cycles de vie fluides.',
      "Adoucir la visualisation des données pour réduire l'anxiété analytique.",
      "Créer des interfaces qui respirent et s'adaptent à l'utilisateur.",
    ]} />

    <div className="my-16 flex justify-center"><ConfettiButton /></div>
    <NewsletterBox />
    <MoodDivider />
    <AuthorBio />

    <div className="from-skysoft-100 group mt-12 flex cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-gradient-to-r to-white p-8 text-center" onClick={onReadNext}>
      <p className="text-skysoft-500 mb-2 text-xs font-bold uppercase tracking-widest">Chapitre Suivant</p>
      <h3 className="group-hover:text-skysoft-500 mb-4 font-serif text-2xl font-bold text-slate-700 transition-colors">La Magie de l'Imparfait</h3>
      <div className="group-hover:bg-skysoft-400 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-md transition-all group-hover:text-white">
        <ArrowRight size={20} />
      </div>
    </div>
  </article>
)

export default ArticleFuturWebOrganique
