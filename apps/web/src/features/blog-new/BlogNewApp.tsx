import React, { useState } from 'react';
import { 
  SoftBadge, InteractiveHighlight, AudioSnippet, TooltipTerm, MoodDivider, 
  StatCircle, SoftLinkButton, BreathingCircle, TypewriterText, ZenCheckpoint 
} from './components/AtomComponents';
import { 
  QuoteCard, InfoAccordion, ComparisonTable, ProductCard, KeyTakeawayList, 
  NewsletterBox, GalleryGrid, RelatedPostCard, AuthorBio, SoftCodeBlock, 
  BeforeAfterSlider, VerticalStepper, MoodSlider, SentimentPoll, GlassCard 
} from './components/BlockComponents';
import { 
    SoftColorPalette, FontPlayground, SoftSwitch, GlassModal, SkeletonSoft,
    MagneticButton, TiltCard, WaveDivider, SoundBoard, ImageReveal,
    CursorFollower, ScrollProgressCircular, NotificationToast, ConfettiButton,
    AccordionGallery, TypingIndicator, GentleChart, DragDropZone, TextTexture,
    FocusTimer
} from './components/NewInteractiveComponents';
import {
    ConsentSlider, NoiseCancelingSwitch, DigitalGardenPlant, 
    PatternTransformer, TimeWellSpentGauge
} from './components/EthicalComponents';
import {
    NeoMondrian, BlendModeStudy, EditorialSpread, DepthStack, RhythmScale
} from './components/VisualComponents';
import {
    DailyEnergyFlow, CourseModulePath, DigitalAssetShowcase, 
    PodcastMiniPlayer, GentlePricingCard
} from './components/ProductivityComponents';
import {
    ZenBundleCard, SerenityBooking, FocusPlaylist, KindnessWall, 
    FreebieMagnet, IntentionInput, WorkshopCircle, TaskBloom, 
    TemplateGallery, ResourceLibrary
} from './components/BusinessComponents';
import {
    MoonPhaseTracker, AffirmationCard, DailyRitualStack, TeaBrewTimer, 
    VisionBoardGrid, JournalPrompt, EnergyAligner, HabitWatercolor,
    WorkModeToggle, BreathingGuide
} from './components/RitualComponents';
import {
    FoundationBricks, ServiceMenuCard, BlueprintMap, ToolboxTray, 
    IncomeStreamFountain, ClientPathGame, ArchiveDrawer, MoodBoardCollage,
    MaintenanceLog, KeyRingAccess
} from './components/ArchitectureComponents';
import {
    MermaidDiagram, DecisionCompass, ComplexityReducer, FeedbackLoopCircle,
    LayeredContextMap
} from './components/SystemComponents';
import {
    KintsugiCard, BambooGrowthChart, ErrorReframer, ElasticMindset, PerspectiveShifter
} from './components/ResilienceComponents';
import {
    ColorPiano, TextureFeeler, AromaDiffuser, TasteShaper, HapticLab
} from './components/SensoryComponents';
import {
    SlowStartButton, RiverFlowKanban, BenefitSlider, MicroStepLadder, DecisionFunnel
} from './components/MomentumComponents';
import {
    ConceptConstellation, SignalTuner, LogicGateFlow, ZettelkastenDrawer, EntropySlider
} from './components/StructuralComponents';
import {
    DoubleDiamondProcess, SwissCheeseModel, ImpactEffortPlot, MindsetFlipper, CommitmentStamp
} from './components/LearningComponents';
import {
    BrandArchetypeSelector, ContentCooker, VanityMetricShield, OfferLadder, 
    IdealClientRadar, NurtureSequence, SlowSocialPost, PartnershipHandshake, 
    EthicalSalesChecklist, GratitudeReceipt
} from './components/MarketingComponents';
import {
    SalamiSlicer, NoGenerator, EisenhowerMatrix, Flywheel, BrainDump,
    InputOutputScale, FiveWhysExcavator, ForgettingCurve, PromiseJar, DecisionTree
} from './components/ToolboxComponents';
import { 
    PomodoroPetals, PerspectiveGlass, UnsubSwipe, ExpectationBalloon, EmpathyTranslator 
} from './components/ExtraTools';
import {
    WorryShredder, ParetoProgressBar, RealityCheckGrid, SilencePlayer, SocialBattery
} from './components/MoreTools';
import {
    DigitalComposter, SleepWave, NotificationSieve, UnfollowScale, GratitudeSky
} from './components/EvenMoreTools';
import {
    AttentionBattery, FocusBubble, DigitalSunset, ScrollOdometer, MindfulBreathing
} from './components/EcologyComponents';
import {
    HourglassLoader, PatienceButton, MemoryFader, SlowRevealImage, TimeCapsule
} from './components/TimeComponents';
import {
    ActiveListening, DigitalWarmth, SharedPresence, KindnessRipple, EmpathyBridge
} from './components/ConnectionComponents';
import {
    WabiSabiButton, DigitalKintsugi, WatercolorTrail, DriftingThoughts, ImperfectGrid
} from './components/WabiSabiComponents';
import { ReadingProgressBar, FloatingActionMenu, Footer, Navbar } from './components/Layout';
import { HighlightableArticle } from './components/HighlightCommentSystem';
import { Calendar, Clock, Feather, ArrowRight, ShieldCheck, LayoutGrid, Sparkles, Sprout, Moon, Home, Map, Anchor, Eye, BatteryCharging, Network, BrainCircuit, Wrench, PackagePlus, Leaf, Droplets, Wind } from 'lucide-react';

const ArticleOne: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="salmon">Lifestyle</SoftBadge>
            <SoftBadge color="sky">Design</SoftBadge>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            L'Art de la <span className="text-transparent bg-clip-text bg-gradient-to-r from-salmon-300 to-salmon-400">Douceur</span> Numérique
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 14 Octobre 2023</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 15 min de lecture</span>
             </div>
          </div>
        </header>

        <div className="rounded-[3rem] overflow-hidden shadow-xl shadow-salmon-100/50 mb-16 aspect-video relative group">
           <img 
             src="https://picsum.photos/1200/800" 
             alt="Soft Aesthetic Desk" 
             className="w-full h-full object-cover transition-transform duration-[1.5s] ease-in-out group-hover:scale-105"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>
          
          <div className="flex items-start gap-4 mb-8">
            <Feather className="w-12 h-12 text-salmon-300 flex-shrink-0 mt-1" />
            <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
              Dans un monde numérique saturé de notifications urgentes et de contrastes violents, choisir la douceur n'est pas une faiblesse. C'est une rébellion silencieuse. C'est le <TypewriterText text="Slow Web" />.
            </p>
          </div>

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">Introduction : La quête du calme</h2>
          <p>
            Imaginez entrer dans une pièce aux murs blancs cassés, où une musique lo-fi joue doucement. C'est ce que nous cherchons à recréer numériquement. L'utilisateur moyen scrolle l'équivalent de la hauteur de la Tour Eiffel chaque jour. Notre responsabilité, en tant que créateurs, est de transformer cette ascension vertigineuse en une promenade de santé.
          </p>
          <p>
             C'est ici qu'intervient le concept d'<InteractiveHighlight tooltip="Une approche centrée sur le bien-être émotionnel">UI Bienveillante</InteractiveHighlight>. Ce n'est pas seulement une question d'esthétique, c'est une question de santé mentale.
          </p>

          <AudioSnippet title="Ambiance Sonore : Matin Calme" duration="02:34" />

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">1. Le Code qui Caresse</h2>
          <p>
            On pense souvent que le "soft design" est purement visuel. Mais il commence dans le code. Un code propre, sémantique, qui charge rapidement, est une forme de respect envers l'utilisateur. C'est la politesse du web.
          </p>
          
          <p>
            Observez la différence entre une approche brutale et une approche douce dans l'implémentation d'un bouton. La transition n'est pas un détail, c'est la respiration de l'interface.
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
            La propriété <code>cubic-bezier</code> est ici essentielle. Elle imite la physique du monde réel. Rien dans la nature ne démarre ou ne s'arrête instantanément. Tout a une inertie.
          </p>

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">2. L'Impact Visuel : Avant et Après</h2>
          <p>
            Passer d'un design utilitaire "Hard" à un design "Soft" ne demande pas de tout reconstruire, mais de repenser les finitions. Regardez comment l'arrondissement des angles et l'adoucissement des ombres changent radicalement la perception d'une image.
          </p>

          <BeforeAfterSlider 
            beforeImg="https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
            afterImg="https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80&blur=2" 
          />
          <p className="text-xs text-center text-slate-400 mt-2">Le flou et la désaturation (à droite) créent une distance cognitive apaisante.</p>

          <div className="my-12">
            <GalleryGrid images={[
                "https://images.unsplash.com/photo-1517816428104-797678c7cf0c?auto=format&fit=crop&w=600&q=80", 
                "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80", 
                "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
            ]} />
          </div>

          <p>
            Fusce tincidunt, nisl eget <TooltipTerm term="hygge" definition="Concept danois de bien-être et de convivialité." /> consequat, odio nisl risus, et scelerisque arcu nibh. C'est l'accumulation de ces détails qui crée une atmosphère.
          </p>

          <QuoteCard 
            text="Le design ne doit pas seulement être fonctionnel, il doit être une caresse pour les yeux et l'esprit. Chaque pixel doit avoir une intention de bienveillance."
            author="Sophie T."
          />
          
          <ZenCheckpoint />

          <h3 className="font-serif text-2xl text-slate-700 font-bold mt-8 mb-4">L'impact psychologique des couleurs pastel</h3>
          <p>
            Pourquoi le "Millennial Pink" ou le "Gen Z Green" sont-ils omniprésents ? Parce qu'ils sont pauvres en saturation. Une couleur très saturée demande au cerveau de traiter un signal fort, comme une alerte. Les pastels disent à notre système limbique : "Il n'y a pas de danger ici".
          </p>

          <GlassCard 
            word="Psychologie des Couleurs" 
            def="L'utilisation de teintes à faible longueur d'onde (bleus, verts) et faible saturation réduit la pression artérielle et le rythme cardiaque." 
          />

          <div className="flex flex-col md:flex-row justify-center gap-8 my-12">
             <StatCircle value="85%" label="Réduction du stress" />
             <StatCircle value="3x" label="Plus d'engagement" />
          </div>

          <ComparisonTable 
            rows={[
              { feature: "Typographie", oldWay: "Noir Pur (#000000)", newWay: "Gris Ardoise (#4A4A4A)" },
              { feature: "Bords", oldWay: "Angles droits vifs", newWay: "Arrondis XL (2rem)" },
              { feature: "Ombres", oldWay: "Noires et dures", newWay: "Colorées et diffuses" },
              { feature: "Mouvements", oldWay: "Linéaires (Linear)", newWay: "Organiques (Ease-Out)" },
            ]}
          />

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">3. La Narration Interactive</h2>
          <p>
             Une interface douce ne vous jette pas l'information au visage. Elle vous la raconte, étape par étape. C'est ce qu'on appelle le "Progressive Disclosure".
          </p>

          <VerticalStepper 
            steps={[
                { title: "Amorce (Trigger)", desc: "L'élément attire l'attention par un mouvement subtil ou une couleur douce." },
                { title: "Action", desc: "L'utilisateur interagit avec un effort minimal (loi de Fitts)." },
                { title: "Feedback", desc: "Le système répond immédiatement par une validation visuelle ou haptique satisfaisante." },
                { title: "Récompense", desc: "Le sentiment d'accomplissement ou de plaisir esthétique." }
            ]}
          />

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">4. Respirer avec l'Interface</h2>
          <p>
             Et si votre site web aidait réellement l'utilisateur à se détendre ? Nous expérimentons avec des animations synchronisées sur le rythme respiratoire humain moyen (environ 12 à 20 cycles par minute au repos).
          </p>

          <BreathingCircle />

          <p>
             Regardez le cercle ci-dessus. Il ne fait rien d'autre qu'exister, mais son rythme influence le vôtre. C'est du biomimétisme appliqué à l'UI.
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

          <h2 className="font-serif text-3xl text-slate-800 font-bold mt-12 mb-6">Conclusion : Vers un Web plus humain</h2>
          <p>
             Adopter la douceur numérique, c'est refuser que la technologie soit une source d'anxiété. C'est construire des refuges virtuels.
          </p>
          <p>
             Nous avons le pouvoir de changer l'humeur de quelqu'un simplement par la façon dont nous faisons apparaître une modale ou dont nous rédigeons un message d'erreur (ce que nous préférons appeler un "message d'orientation").
          </p>

          <SentimentPoll />

          <KeyTakeawayList points={[
             "Privilégier les contrastes doux mais accessibles (WCAG).",
             "Utiliser des animations organiques (ease-out, spring physics).",
             "Laisser respirer le contenu avec des marges généreuses.",
             "Penser l'interface comme un lieu de repos, pas un panneau publicitaire."
          ]} />
          
          <MoodDivider />
          <AuthorBio />

          <div className="mt-12 p-8 bg-gradient-to-r from-cream-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-salmon-400 uppercase tracking-widest mb-2">Article Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-salmon-500 transition-colors">Le Minimalisme Chaleureux : L'émotion par le vide</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-salmon-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
          </div>
          
    </article>
);

const ArticleTwo: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Minimalisme Chaleureux</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Moins, c'est mieux. Mais moins ne veut pas dire froid. Explorez comment l'interactivité douce peut réchauffer l'expérience.
        </p>
        <SoftColorPalette />
        <FontPlayground />
        <SoftSwitch />
        <GlassModal />
        <SkeletonSoft />
        <div className="flex justify-center gap-4">
            <MagneticButton text="Attraction"/>
        </div>
        <TiltCard />
        <WaveDivider />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Design Éthique &rarr;</div>
    </article>
);

const ArticleThree: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Design Éthique</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Respecter l'utilisateur, c'est respecter son temps, ses données et son attention.
        </p>
        <ConsentSlider />
        <NoiseCancelingSwitch />
        <DigitalGardenPlant />
        <PatternTransformer />
        <TimeWellSpentGauge />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Architecture Invisible &rarr;</div>
    </article>
);

const ArticleFour: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Architecture Invisible</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            La structure qui ne se voit pas mais qui se ressent. L'harmonie visuelle est une science.
        </p>
        <NeoMondrian />
        <BlendModeStudy />
        <EditorialSpread />
        <DepthStack />
        <RhythmScale />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Organisation Organique &rarr;</div>
    </article>
);

const ArticleFive: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Organisation Organique</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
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
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Écosystème Créatif &rarr;</div>
    </article>
);

const ArticleSix: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Écosystème Créatif</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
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
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Rituels & Ancrages &rarr;</div>
    </article>
);

const ArticleSeven: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Rituels & Ancrages</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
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
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Architecture Sereine &rarr;</div>
    </article>
);

const ArticleEight: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Architecture Sereine</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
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
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Cartographie des Systèmes &rarr;</div>
    </article>
);

const ArticleNine: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Cartographie des Systèmes</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Visualiser la complexité pour mieux la naviguer. Le design systémique au service de la clarté.
        </p>
        <MermaidDiagram chart={`
        graph TD
            A[Entrée] --> B{Filtre}
            B -->|Oui| C[Traitement Doux]
            B -->|Non| D[Rejet Bienveillant]
            C --> E[Sortie Calme]
        `} title="Flux de Données Serein" />
        <DecisionCompass />
        <ComplexityReducer />
        <FeedbackLoopCircle />
        <LayeredContextMap />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Résilience Douce &rarr;</div>
    </article>
);

const ArticleTen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Résilience Douce</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Accepter l'imperfection, réparer les failles avec de l'or, et grandir à son propre rythme.
        </p>
        <KintsugiCard />
        <BambooGrowthChart />
        <ErrorReframer />
        <ElasticMindset />
        <PerspectiveShifter />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Synesthésie Digitale &rarr;</div>
    </article>
);

const ArticleEleven: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Synesthésie Digitale</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Éveiller les sens à travers l'écran. Voir la musique, toucher la lumière.
        </p>
        <ColorPiano />
        <TextureFeeler />
        <AromaDiffuser />
        <TasteShaper />
        <HapticLab />
        <div className="grid grid-cols-2 gap-4 my-8">
            <NotificationToast />
            <ConfettiButton />
        </div>
        <AccordionGallery />
        <TypingIndicator />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers L'Inertie Créative &rarr;</div>
    </article>
);

const ArticleTwelve: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">L'Inertie Créative</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Le plus dur est de commencer. Voici des outils pour lancer la machine sans forcer.
        </p>
        <SlowStartButton label="Démarrer en douceur" />
        <RiverFlowKanban />
        <BenefitSlider />
        <MicroStepLadder />
        <DecisionFunnel />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Ingénierie de la Clarté &rarr;</div>
    </article>
);

const ArticleThirteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Ingénierie de la Clarté</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Structurer le chaos pour faire émerger le sens. Connecter les étoiles.
        </p>
        <ConceptConstellation />
        <SignalTuner />
        <LogicGateFlow />
        <ZettelkastenDrawer />
        <EntropySlider />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Modèles Mentaux Doux &rarr;</div>
    </article>
);

const ArticleFourteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Modèles Mentaux Doux</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Des cadres de pensée pour naviguer dans l'incertitude avec confiance.
        </p>
        <DoubleDiamondProcess />
        <SwissCheeseModel />
        <ImpactEffortPlot />
        <MindsetFlipper />
        <CommitmentStamp />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Boîte à Outils Cognitive &rarr;</div>
    </article>
);

const ArticleFifteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">Boîte à Outils Cognitive</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Des utilitaires pour l'esprit et le cœur.
        </p>
        <SalamiSlicer />
        <NoGenerator />
        <EisenhowerMatrix />
        <Flywheel />
        <BrainDump />
        <InputOutputScale />
        <FiveWhysExcavator />
        <ForgettingCurve />
        <PromiseJar />
        <DecisionTree />
        <NurtureSequence />
        <SlowSocialPost />
        <PartnershipHandshake />
        <EthicalSalesChecklist />
        <GratitudeReceipt />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers Bonus : 5 Outils Extra &rarr;</div>
    </article>
);

const ArticleSixteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">5 Outils Extra : Aller Plus Loin</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Encore plus de douceur pour votre quotidien numérique.
        </p>
        <PomodoroPetals />
        <PerspectiveGlass />
        <UnsubSwipe />
        <ExpectationBalloon />
        <EmpathyTranslator />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers L'Écologie Mentale &rarr;</div>
    </article>
);

const ArticleSeventeen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <h1 className="font-serif text-4xl font-bold mb-8">L'Écologie Mentale</h1>
        <p className="lead text-xl text-slate-500 font-serif leading-relaxed mb-8">
            Préserver son espace intérieur comme une forêt sacrée.
        </p>
        <WorryShredder />
        <ParetoProgressBar />
        <RealityCheckGrid />
        <SilencePlayer />
        <SocialBattery />
        <div onClick={onReadNext} className="mt-12 cursor-pointer text-center text-salmon-400 font-bold hover:underline">Continuer vers L'Hygiène Vitale &rarr;</div>
    </article>
);

const ArticleEighteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Santé</SoftBadge>
            <SoftBadge color="salmon">Bien-être</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-salmon-300">
             <Droplets size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            L'Hygiène Vitale : <span className="text-transparent bg-clip-text bg-gradient-to-r from-salmon-400 to-skysoft-400">Harmoniser</span> Corps & Esprit
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 12 Décembre 2024</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 11 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Pour être créatif, il faut être vivant. Ces 5 derniers outils sont dédiés à la machine la plus complexe et la plus précieuse de votre business : vous-même.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">1. Le Composteur d'Idées</h2>
        <p>
            Toutes les idées ne sont pas faites pour éclore maintenant. Certaines doivent retourner à la terre pour nourrir les prochaines. Ne supprimez pas, compostez.
        </p>
        <DigitalComposter />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">2. Ondes de Sommeil (90 min)</h2>
        <p>
            Se réveiller au milieu d'un cycle de sommeil, c'est commencer la journée avec un handicap. Surfez sur les cycles de 90 minutes pour une énergie optimale.
        </p>
        <SleepWave />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">3. Le Tamis à Notifications</h2>
        <p>
            Tout ne mérite pas votre attention immédiate. Visualisez le filtrage nécessaire pour ne laisser passer que les pépites d'or de votre vie numérique.
        </p>
        <NotificationSieve />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">4. La Balance "Valeur vs Bruit"</h2>
        <p>
            Hésitez-vous à vous désabonner ? Utilisez cette balance émotionnelle. Si un compte vous apporte plus de frustration que d'inspiration, il est temps de lâcher prise.
        </p>
        <UnfollowScale />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">5. Le Ciel de Gratitude</h2>
        <p>
            Finissons par la lumière. Chaque petite joie est une étoile. Ne les laissez pas s'éteindre, accrochez-les dans votre ciel pour les nuits plus sombres.
        </p>
        <GratitudeSky />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Au Revoir Doux</h2>
        <p>
            Merci d'avoir exploré ces 22 articles et plus de 90 composants interactifs. Puissent-ils vous inspirer à construire un web (et une vie) plus doux.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">L'Écologie de l'Attention</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleNineteen: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Écologie</SoftBadge>
            <SoftBadge color="salmon">Attention</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-skysoft-400">
             <Leaf size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            L'Écologie de <span className="text-transparent bg-clip-text bg-gradient-to-r from-skysoft-400 to-salmon-400">l'Attention</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 24 Février 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 8 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Notre attention est une ressource finie, tout comme l'eau ou l'air. Comment concevoir des interfaces qui la préservent plutôt que de l'épuiser ? Voici 5 outils pour une écologie numérique.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">1. La Batterie Cognitive</h2>
        <p>
            Chaque onglet ouvert, chaque tâche en attente consomme de l'énergie en arrière-plan. Visualisez cette charge pour mieux la gérer.
        </p>
        <AttentionBattery />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">2. La Bulle de Concentration</h2>
        <p>
            La concentration est fragile. Protégez-la dans une bulle qui grandit avec le temps, mais qui éclate à la moindre distraction.
        </p>
        <FocusBubble />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">3. Le Crépuscule Numérique</h2>
        <p>
            Nos écrans ne devraient pas crier "Midi !" quand il est 22h. Laissez l'interface s'endormir avec vous.
        </p>
        <DigitalSunset />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">4. L'Odomètre de Défilement</h2>
        <p>
            Prenez conscience de la distance physique que vos doigts parcourent chaque jour sur le verre froid de votre écran.
        </p>
        <ScrollOdometer />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">5. Respiration Consciente</h2>
        <p>
            Avant de répondre à cet e-mail stressant, prenez le temps de synchroniser votre respiration avec cette animation apaisante.
        </p>
        <MindfulBreathing />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Au Revoir Doux</h2>
        <p>
            Merci d'avoir exploré ces articles et composants interactifs. Puissent-ils vous inspirer à construire un web (et une vie) plus doux.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">Le Temps Suspendu</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleTwenty: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Temps</SoftBadge>
            <SoftBadge color="salmon">Patience</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-amber-400">
             <Clock size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            Le Temps <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-salmon-400">Suspendu</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 10 Mars 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 9 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Dans un monde obsédé par la vitesse et l'immédiateté, la lenteur devient un luxe. Et si nous concevions des interfaces qui nous invitent à ralentir, à respirer, et à agir avec intention ?
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">1. Le Sablier Numérique</h2>
        <p>
            L'attente n'est pas toujours un défaut de performance. Parfois, c'est une opportunité de pause. Un chargement assumé et esthétique peut devenir un moment de calme.
        </p>
        <HourglassLoader />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">2. Le Bouton de Patience</h2>
        <p>
            Combien d'actions regrettons-nous d'avoir cliquées trop vite ? Exiger de maintenir un bouton enfoncé pendant quelques secondes force la réflexion et prévient l'impulsivité.
        </p>
        <PatienceButton />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">3. L'Encre Éphémère</h2>
        <p>
            Nous avons peur du vide et de l'oubli. Écrire sans laisser de trace permet de libérer la pensée sans la pression de la perfection ou de la permanence.
        </p>
        <MemoryFader />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">4. La Révélation Lente</h2>
        <p>
            L'immédiateté tue le désir. Une image qui se dévoile lentement demande de l'attention et récompense la patience par la beauté.
        </p>
        <SlowRevealImage />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">5. La Capsule Temporelle</h2>
        <p>
            Différer la gratification est l'une des compétences les plus difficiles à maîtriser. Une capsule temporelle nous apprend à attendre pour recevoir.
        </p>
        <TimeCapsule />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Au Revoir Doux</h2>
        <p>
            Merci d'avoir pris le temps de ralentir avec nous. Que ces outils vous inspirent à créer des espaces numériques où le temps n'est plus un ennemi, mais un allié.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">Connexion Humaine</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleTwentyOne: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Connexion</SoftBadge>
            <SoftBadge color="salmon">Empathie</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-purple-400">
             <Network size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            La Connexion <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-salmon-400">Humaine</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 15 Avril 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 10 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Derrière chaque écran se trouve un être humain. Comment concevoir des interfaces qui favorisent l'empathie, la chaleur et la véritable connexion plutôt que la simple transaction ?
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">1. L'Écoute Active</h2>
        <p>
            Dans nos conversations numériques, nous écrivons souvent notre réponse avant même que l'autre n'ait terminé. Une interface peut nous encourager à simplement écouter.
        </p>
        <ActiveListening />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">2. La Chaleur Numérique</h2>
        <p>
            Le ton d'une interface (son "Tone of Voice") se ressent autant qu'il se lit. Voyez comment la forme et le fond peuvent réchauffer un simple message d'erreur.
        </p>
        <DigitalWarmth />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">3. La Présence Partagée</h2>
        <p>
            Parfois, nous n'avons pas besoin de parler. Nous avons juste besoin de savoir que nous ne sommes pas seuls dans l'immensité du réseau.
        </p>
        <SharedPresence />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">4. L'Onde de Bienveillance</h2>
        <p>
            Un petit geste peut avoir de grandes répercussions. Visualisez l'impact d'une action positive dans un espace partagé.
        </p>
        <KindnessRipple />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">5. Le Pont d'Empathie</h2>
        <p>
            L'empathie n'est pas un état, c'est un mouvement. C'est l'effort conscient de rapprocher son point de vue de celui de l'autre jusqu'à trouver un terrain d'entente.
        </p>
        <EmpathyBridge />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Au Revoir Doux</h2>
        <p>
            Merci d'avoir exploré ces concepts avec nous. Que vos créations numériques soient toujours empreintes d'humanité et de chaleur.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">L'Esthétique de la Lenteur</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleTwentyTwo: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Design</SoftBadge>
            <SoftBadge color="salmon">Lenteur</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-skysoft-400">
             <Sparkles size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            L'Esthétique de la <span className="text-transparent bg-clip-text bg-gradient-to-r from-skysoft-400 to-salmon-400">Lenteur</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 2 Mai 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 15 min de lecture</span>
             </div>
          </div>
        </header>

        <div className="rounded-[3rem] overflow-hidden shadow-xl shadow-skysoft-100/50 mb-16 aspect-video relative group">
           <img 
             src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
             alt="Slow Living" 
             className="w-full h-full object-cover transition-transform duration-[2s] ease-in-out group-hover:scale-105"
           />
        </div>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Dans une ère dominée par la gratification instantanée et les micro-interactions frénétiques, l'esthétique de la lenteur émerge comme une nécessité vitale. Ce n'est pas simplement une question de temps de chargement, mais une philosophie de conception qui privilégie la profondeur, la réflexion et la <InteractiveHighlight tooltip="La capacité à être pleinement présent">pleine conscience</InteractiveHighlight> numérique.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Le Paradoxe de la Vitesse</h2>
        <p>
            Depuis les débuts du web, la vitesse a été le Saint Graal. Nous avons optimisé chaque octet, minifié chaque script, et déployé des réseaux de diffusion de contenu (CDN) à travers le globe pour gagner quelques millisecondes. Et pourtant, cette course effrénée a un coût psychologique. L'utilisateur est bombardé d'informations à une vitesse qui dépasse sa capacité de traitement émotionnel.
        </p>
        <p>
            La lenteur intentionnelle, ou <TooltipTerm term="Friction Positive" definition="L'ajout délibéré de résistance dans une interface pour encourager la réflexion." />, n'est pas un défaut technique. C'est un choix de design. C'est la différence entre un fast-food avalé en cinq minutes et un repas gastronomique savouré pendant des heures.
        </p>

        <QuoteCard 
            text="La nature ne se presse pas, et pourtant tout est accompli. Pourquoi nos interfaces devraient-elles nous imposer un rythme que notre biologie rejette ?"
            author="Lao Tseu (Revisité)"
        />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">L'Impact Visuel de la Transition</h2>
        <p>
            Observez comment une transition douce peut transformer la perception d'une image. Le glissement progressif d'un état à un autre permet à l'œil de s'adapter et au cerveau d'assimiler le changement sans déclencher de réponse de stress.
        </p>

        <BeforeAfterSlider 
            beforeImg="https://images.unsplash.com/photo-1518495973542-4542c06a5843?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
            afterImg="https://images.unsplash.com/photo-1518495973542-4542c06a5843?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80&blur=10" 
        />

        <p className="mt-8">
            Cette douceur visuelle s'accompagne souvent d'une palette de couleurs désaturées. Les couleurs vives crient pour attirer l'attention, tandis que les pastels murmurent.
        </p>

        <div className="flex flex-col md:flex-row justify-center gap-8 my-12">
             <StatCircle value="-40%" label="Fatigue Visuelle" />
             <StatCircle value="+25%" label="Temps de Rétention" />
             <StatCircle value="90%" label="Sentiment de Calme" />
        </div>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Mosaïque de la Sérénité (Grille 4x4)</h2>
        <p>
            La répétition de motifs doux et de coins arrondis crée un rythme visuel apaisant. Voici une exploration visuelle de textures et de moments capturés, organisés dans une grille stricte mais aux bords adoucis.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-12">
           {Array.from({length: 16}).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl shadow-sm aspect-square relative group">
                 <img 
                    src={`https://picsum.photos/seed/${i + 200}/400/400?blur=2`} 
                    alt={`Texture ${i}`} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                 />
                 <div className="absolute inset-0 bg-salmon-200/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-overlay"></div>
              </div>
           ))}
        </div>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Repenser les Composants Standards</h2>
        <p>
            Même les éléments les plus basiques d'une interface peuvent être repensés à travers le prisme de la lenteur. Un tableau de comparaison, par exemple, n'a pas besoin d'être une grille rigide de lignes noires.
        </p>

        <ComparisonTable 
            rows={[
              { feature: "Chargement", oldWay: "Spinners frénétiques", newWay: "Squelettes doux (SkeletonSoft)" },
              { feature: "Boutons", oldWay: "Changement de couleur instantané", newWay: "Transitions de 400ms (Ease-out)" },
              { feature: "Typographie", oldWay: "Densité maximale, sans-serif pur", newWay: "Espacement généreux, touches de serif" },
              { feature: "Notifications", oldWay: "Pop-ups rouges intrusifs", newWay: "Toasts subtils en bas de l'écran" },
            ]}
        />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">La Symphonie du Silence</h2>
        <p>
            L'espace blanc est le silence de la conception visuelle. Tout comme la musique a besoin de silence entre les notes pour créer une mélodie, une interface a besoin d'espace pour que le contenu puisse respirer. Ne craignez pas le vide ; célébrez-le.
        </p>

        <GlassCard 
            word="Horror Vacui" 
            def="La peur du vide. En design, c'est la tendance à remplir chaque espace disponible avec de l'information. L'esthétique de la lenteur est l'antidote à l'horror vacui." 
        />

        <p className="mt-8">
            En conclusion, concevoir pour la lenteur est un acte de rébellion bienveillante. C'est choisir de respecter le système nerveux de l'utilisateur plutôt que d'optimiser uniquement pour les métriques d'engagement à court terme. C'est construire un web où l'on a envie de s'attarder, non pas par addiction, mais par confort.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">Le Futur du Web Organique</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleTwentyThree: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="sky">Futur</SoftBadge>
            <SoftBadge color="salmon">Organique</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-skysoft-500">
             <Sprout size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            Le Futur du Web <span className="text-transparent bg-clip-text bg-gradient-to-r from-skysoft-500 to-green-400">Organique</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 18 Juin 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 12 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Nous avons passé des décennies à construire des interfaces qui ressemblent à des machines : rigides, carrées, binaires. Le prochain grand saut paradigmatique du design numérique ne sera pas technologique, il sera biologique. Bienvenue dans l'ère du web organique.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">L'Inspiration Biomimétique</h2>
        <p>
            Le biomimétisme consiste à s'inspirer des formes, des matières, des propriétés et des fonctions du vivant. Appliqué à l'interface utilisateur, cela signifie créer des expériences qui semblent croître, respirer et s'adapter à leur environnement, tout comme une plante s'oriente vers la lumière.
        </p>

        <ImageReveal 
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
            alt="Nature Meets Tech" 
        />
        <p className="text-xs text-center text-slate-400 mt-2">Passez votre souris pour révéler la clarté sous le brouillard.</p>

        <p className="mt-8">
            Les interfaces organiques rejettent la tyrannie du pixel parfait au profit de la fluidité. Elles utilisent des algorithmes génératifs pour créer des motifs uniques pour chaque utilisateur, reflétant la diversité infinie de la nature.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">L'Évolution des Composants</h2>
        <p>
            Comment cette philosophie se traduit-elle concrètement dans nos bibliothèques de composants ? Prenons l'exemple de la navigation et de la découverte de contenu. Au lieu de menus déroulants stricts, nous pouvons utiliser des structures qui se déploient doucement.
        </p>

        <div className="my-12">
            <AccordionGallery />
        </div>

        <p>
            Cette galerie en accordéon n'est pas seulement un moyen de gagner de la place ; c'est une interaction tactile (même avec une souris) qui rappelle le fait de feuilleter un livre ou d'écarter des branches pour voir ce qui se cache derrière.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Données et Sensibilité</h2>
        <p>
            Même la visualisation de données, traditionnellement le domaine le plus froid et mathématique du design, peut être adoucie. Les graphiques n'ont pas besoin d'être des angles aigus et des couleurs primaires agressives.
        </p>

        <GentleChart />

        <p className="mt-8">
            Les courbes de Bézier remplacent les lignes brisées. Les dégradés subtils remplacent les aplats de couleur. La donnée devient un paysage vallonné plutôt qu'un gratte-ciel de béton.
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Le Cycle de Vie d'une Interaction</h2>
        <p>
            Dans un web organique, les interactions ont un cycle de vie. Elles naissent, s'épanouissent et se dissipent. Elles ne disparaissent pas instantanément en un clin d'œil (0ms), mais s'estompent gracieusement.
        </p>

        <VerticalStepper 
            steps={[
                { title: "Émergence", desc: "L'élément apparaît doucement, souvent avec un effet d'échelle (scale) et de fondu (fade)." },
                { title: "Épanouissement", desc: "L'élément atteint sa forme finale, prêt à interagir, avec une légère animation de respiration." },
                { title: "Réaction", desc: "Au survol ou au clic, l'élément répond de manière élastique, imitant la tension superficielle de l'eau." },
                { title: "Dissipation", desc: "Une fois l'action terminée, l'élément se fond dans le décor, laissant l'espace propre." }
            ]}
        />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">L'Illusion de la Physicalité</h2>
        <p>
            Pour que le numérique semble naturel, il doit emprunter des indices au monde physique. L'utilisation de l'inclinaison (tilt) en fonction de la position du curseur donne une illusion de profondeur et de matérialité à des objets purement virtuels.
        </p>

        <div className="flex justify-center my-12">
            <TiltCard />
        </div>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Conclusion : Cultiver notre Jardin Numérique</h2>
        <p>
            Le web organique n'est pas une tendance passagère ; c'est une maturation de notre relation avec la technologie. Nous passons d'une ère de construction industrielle à une ère de culture numérique. Nous ne sommes plus seulement des ingénieurs, nous sommes des jardiniers.
        </p>

        <KeyTakeawayList points={[
             "S'inspirer des formes et des rythmes de la nature (biomimétisme).",
             "Remplacer les transitions abruptes par des cycles de vie fluides.",
             "Adoucir la visualisation des données pour réduire l'anxiété analytique.",
             "Créer des interfaces qui respirent et s'adaptent à l'utilisateur."
        ]} />

        <div className="my-16 flex justify-center">
            <ConfettiButton />
        </div>

        <NewsletterBox />

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Chapitre Suivant</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">La Magie de l'Imparfait</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const ArticleTwentyFour: React.FC<{onReadNext: () => void}> = ({onReadNext}) => (
    <article className="prose prose-slate prose-lg md:prose-xl mx-auto max-w-none animate-fade-in">
        <ScrollProgressCircular />
        
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <SoftBadge color="salmon">Wabi-Sabi</SoftBadge>
            <SoftBadge color="sky">Numérique</SoftBadge>
          </div>
          <div className="flex justify-center mb-4 text-amber-500">
             <Wind size={48} />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-slate-800 leading-tight mb-8">
            La Magie de <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-salmon-400">l'Imparfait</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-slate-400">
             <div className="flex items-center gap-2">
                <img src="https://picsum.photos/100/100?grayscale" alt="Author" className="w-8 h-8 rounded-full border border-white" />
                <span className="text-slate-600 font-medium">Léa Doucet</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="flex items-center gap-1"><Calendar size={14}/> 12 Septembre 2026</span>
               <span className="flex items-center gap-1"><Clock size={14}/> 11 min de lecture</span>
             </div>
          </div>
        </header>

        <p className="lead text-xl md:text-2xl text-slate-500 font-serif leading-relaxed">
            Le Wabi-Sabi est un concept esthétique japonais célébrant l'imperfection, l'impermanence et l'inachèvement. Et si nous appliquions cette philosophie à nos interfaces, traditionnellement obsédées par la symétrie et la perfection au pixel près ?
        </p>

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">1. Le Bouton Organique</h2>
        <p>
            Un bouton n'a pas besoin d'être un rectangle parfait. En introduisant une légère asymétrie qui change à chaque interaction, l'élément devient vivant et unique.
        </p>
        <WabiSabiButton />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">2. Le Kintsugi Numérique</h2>
        <p>
            Le Kintsugi est l'art de réparer les objets brisés avec de l'or, soulignant la faille plutôt que de la cacher. Une erreur 404 ou un état vide peut devenir une opportunité de beauté.
        </p>
        <DigitalKintsugi />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">3. La Traînée d'Aquarelle</h2>
        <p>
            L'éphémère a son propre charme. Laisser une trace douce et colorée qui s'estompe lentement rappelle la fluidité de l'eau et la nature passagère de nos actions numériques.
        </p>
        <WatercolorTrail />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">4. Les Pensées Flottantes</h2>
        <p>
            Toutes nos saisies ne doivent pas être gravées dans le marbre d'une base de données. Parfois, écrire pour voir les mots s'envoler est plus libérateur que de les sauvegarder.
        </p>
        <DriftingThoughts />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">5. La Grille Imparfaite</h2>
        <p>
            La perfection des grilles CSS peut sembler stérile. En introduisant des rotations subtiles et des formes organiques, nous recréons la chaleur d'un album photo fait main.
        </p>
        <ImperfectGrid />

        <h2 className="font-serif text-3xl text-slate-800 font-bold mt-16 mb-6">Conclusion : Célébrer l'Humain</h2>
        <p>
            L'imperfection est la signature de l'humain. En l'intégrant dans nos designs, nous rappelons à nos utilisateurs qu'il y a des personnes derrière l'écran, avec leurs failles, leur créativité et leur chaleur.
        </p>

        <MoodDivider />
        <AuthorBio />

        <div className="mt-12 p-8 bg-gradient-to-r from-skysoft-100 to-white rounded-3xl border border-slate-100 flex flex-col items-center text-center cursor-pointer group" onClick={onReadNext}>
                <p className="text-xs font-bold text-skysoft-500 uppercase tracking-widest mb-2">Cycle Infini</p>
                <h3 className="font-serif text-2xl text-slate-700 font-bold mb-4 group-hover:text-skysoft-500 transition-colors">Retour au début</h3>
                <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 group-hover:bg-skysoft-400 group-hover:text-white transition-all">
                    <ArrowRight size={20} />
                </div>
        </div>
    </article>
);

const SLUG_TO_VIEW: Record<string, string> = {
  'art-douceur-numerique': 'article1',
  'minimalisme-chaleureux': 'article2',
  'design-ethique': 'article3',
  'architecture-invisible': 'article4',
  'organisation-organique': 'article5',
  'ecosysteme-creatif': 'article6',
  'rituels-ancrages': 'article7',
  'architecture-sereine': 'article8',
  'cartographie-systemes': 'article9',
  'resilience-douce': 'article10',
  'synesthesie-digitale': 'article11',
  'inertie-creative': 'article12',
  'ingenierie-clarte': 'article13',
  'modeles-mentaux-doux': 'article14',
  'boite-outils-cognitive': 'article15',
  'outils-extra': 'article16',
  'ecologie-mentale': 'article17',
  'hygiene-vitale': 'article18',
  'ecologie-attention': 'article19',
  'temps-suspendu': 'article20',
  'connexion-humaine': 'article21',
  'esthetique-lenteur': 'article22',
  'futur-web-organique': 'article23',
  'magie-imparfait': 'article24',
};

type AppProps = { initialArticle?: string };

const App: React.FC<AppProps> = ({ initialArticle }) => {
  const initial = initialArticle ? (SLUG_TO_VIEW[initialArticle] ?? 'article1') : 'article1';
  const [currentView, setCurrentView] = useState(initial);

  const renderView = () => {
    switch(currentView) {
      case 'article1': return <ArticleOne onReadNext={() => setCurrentView('article2')} />;
      case 'article2': return <ArticleTwo onReadNext={() => setCurrentView('article3')} />;
      case 'article3': return <ArticleThree onReadNext={() => setCurrentView('article4')} />;
      case 'article4': return <ArticleFour onReadNext={() => setCurrentView('article5')} />;
      case 'article5': return <ArticleFive onReadNext={() => setCurrentView('article6')} />;
      case 'article6': return <ArticleSix onReadNext={() => setCurrentView('article7')} />;
      case 'article7': return <ArticleSeven onReadNext={() => setCurrentView('article8')} />;
      case 'article8': return <ArticleEight onReadNext={() => setCurrentView('article9')} />;
      case 'article9': return <ArticleNine onReadNext={() => setCurrentView('article10')} />;
      case 'article10': return <ArticleTen onReadNext={() => setCurrentView('article11')} />;
      case 'article11': return <ArticleEleven onReadNext={() => setCurrentView('article12')} />;
      case 'article12': return <ArticleTwelve onReadNext={() => setCurrentView('article13')} />;
      case 'article13': return <ArticleThirteen onReadNext={() => setCurrentView('article14')} />;
      case 'article14': return <ArticleFourteen onReadNext={() => setCurrentView('article15')} />;
      case 'article15': return <ArticleFifteen onReadNext={() => setCurrentView('article16')} />;
      case 'article16': return <ArticleSixteen onReadNext={() => setCurrentView('article17')} />;
      case 'article17': return <ArticleSeventeen onReadNext={() => setCurrentView('article18')} />;
      case 'article18': return <ArticleEighteen onReadNext={() => setCurrentView('article19')} />;
      case 'article19': return <ArticleNineteen onReadNext={() => setCurrentView('article20')} />;
      case 'article20': return <ArticleTwenty onReadNext={() => setCurrentView('article21')} />;
      case 'article21': return <ArticleTwentyOne onReadNext={() => setCurrentView('article22')} />;
      case 'article22': return <ArticleTwentyTwo onReadNext={() => setCurrentView('article23')} />;
      case 'article23': return <ArticleTwentyThree onReadNext={() => setCurrentView('article24')} />;
      case 'article24': return <ArticleTwentyFour onReadNext={() => setCurrentView('article1')} />;
      default: return <ArticleOne onReadNext={() => setCurrentView('article2')} />;
    }
  };

  return (
    <div className="bg-white min-h-screen text-slate-600 selection:bg-salmon-100 selection:text-salmon-900 font-sans">
      <ReadingProgressBar />
      <Navbar onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({top:0, behavior:'smooth'});
      }} currentView={currentView} />
      
      <main className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        <HighlightableArticle>
            {renderView()}
        </HighlightableArticle>
      </main>

      <FloatingActionMenu />
      <Footer />
    </div>
  );
};

export default App;