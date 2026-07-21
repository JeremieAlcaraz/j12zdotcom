export type EditorialComponentType = 'core' | 'specific' | 'business'

export type EditorialComponentRegistryItem = {
  component: string
  role: string
  source: string
  type: EditorialComponentType
}

/**
 * Inventaire déclaratif des composants éditoriaux blog vivants.
 *
 * Ce registre est une matrice de lecture et de gouvernance : il dit quels
 * composants existent, à quoi ils servent, d'où ils viennent et dans quelle
 * famille éditoriale ils vivent.
 *
 * Il ne pilote pas les exports runtime. Les contrats d'exposition restent :
 * - `core-editorial-components.ts` pour la palette disponible par défaut ;
 * - `specific-editorial-components.ts` pour les imports ponctuels ;
 * - `business-editorial-components.ts` pour les imports conversion/business ;
 * - `article-mdx-components.ts` pour l'injection automatique dans les articles.
 */
export const editorialComponentsRegistry = [
  {
    component: 'ArticleBadge',
    role: 'Badge doux token-aware pour qualifier une notion courte, avec variantes éditoriales et design-system.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleHighlight',
    role: 'Surlignage article interactif pour attirer l’attention sur un passage.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleTooltipTerm',
    role: 'Terme article expliqué inline avec une définition courte.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleStrong',
    role: 'Accent inline fort pour signaler une idée importante dans une phrase.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleEmphasis',
    role: 'Emphase inline douce pour nuancer une phrase ou changer légèrement la voix éditoriale.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleTerm',
    role: 'Terme pédagogique inline non interactif pour repérer une notion ou un concept.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleHeading',
    role: 'Titre article contrôlé pour les contenus MDX composés.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleParagraph',
    role: 'Paragraphe article contrôlé pour le corps de lecture ou les leads composés.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleText',
    role: 'Texte article court ou secondaire pour captions, notes et méta-informations éditoriales.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'ArticleLinkButton',
    role: 'Lien bouton doux intégré au flux article.',
    source: '@/shared/ui/rich-content',
    type: 'core',
  },
  {
    component: 'AudioSnippet',
    role: 'Bloc audio court avec titre et durée, conservé pour les articles laboratoire.',
    source: './sources/specific/media-widgets',
    type: 'specific',
  },
  {
    component: 'ArticleCopyBlock',
    role: 'Bloc de contenu copiable pour code, texte brut ou Markdown long.',
    source: './sources/core/editorial-media',
    type: 'core',
  },
  {
    component: 'ArticleCopySnippet',
    role: 'Bloc copiable court pour URL, phrase, prompt ou mini-snippet non-code.',
    source: './sources/core/editorial-media',
    type: 'core',
  },
  {
    component: 'ArticleDiagram',
    role: 'Diagramme statique éditorial pour afficher une image Mermaid/SVG/PNG pré-générée.',
    source: './sources/core/article-diagram.astro',
    type: 'core',
  },
  {
    component: 'ArticleEventCard',
    role: 'Carte d’événement lié résolue depuis le slug canonique, sans dupliquer ses données dans l’article.',
    source: './sources/core/article-event-card.tsx',
    type: 'core',
  },
  {
    component: 'ArticleRelatedEvents',
    role: 'Collection premium d’événements liés : zéro rendu vide, cartes compactes homogènes, statuts accessibles et rail natif contrôlé.',
    source: './sources/core/article-related-events.tsx',
    type: 'core',
  },
  {
    component: 'ArticleRichText',
    role: 'Wrapper article du contenu Markdown/HTML généré automatiquement, basé sur le système .prose partagé.',
    source: '@/shared/ui/rich-content/RichText.astro',
    type: 'core',
  },
  {
    component: 'ArticleFAQ',
    role: 'Section FAQ article réutilisable, basée sur le composant FAQ partagé avec variante article.',
    source: './sources/core/article-faq.astro',
    type: 'core',
  },
  {
    component: 'ArticleCallout',
    role: 'Encadré éditorial pour signaler une idée importante.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleGrid',
    role: 'Grille de cartes éditoriales pour comparer ou structurer des idées.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleQuote',
    role: 'Citation éditoriale mise en valeur.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleTable',
    role: 'Tableau éditorial typé pour comparer des informations, rendu en cartes lisibles sur mobile.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleKeyPoints',
    role: 'Liste de points clés à retenir dans un article.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleRelatedPosts',
    role: 'Section de recommandations éditoriales vers trois articles liés.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'AuthorBio',
    role: 'Bloc bio auteur placeholder, conservé pour les articles laboratoire.',
    source: './sources/specific/article-extras',
    type: 'specific',
  },
  {
    component: 'BeforeAfterSlider',
    role: 'Comparaison visuelle avant/après, utile ponctuellement mais hors palette core.',
    source: './sources/specific/article-extras',
    type: 'specific',
  },
  {
    component: 'ArticleVerticalStepper',
    role: 'Étapes verticales pour dérouler une méthode ou un processus dans un article.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ArticleDefinition',
    role: 'Carte définition avec rendu glass pour présenter une notion éditoriale.',
    source: './sources/core/editorial-blocks',
    type: 'core',
  },
  {
    component: 'ReactionButton',
    role: 'Bouton de réaction simple à un contenu, expérimental et non persisté.',
    source: './sources/specific/feedback-widgets',
    type: 'specific',
  },
  {
    component: 'SentimentPoll',
    role: 'Sondage de ressenti léger dans un article, expérimental et non persisté.',
    source: './sources/specific/feedback-widgets',
    type: 'specific',
  },
  {
    component: 'ArticleDivider',
    role: 'Séparateur éditorial doux entre deux sections d’article.',
    source: './sources/core/editorial-visuals',
    type: 'core',
  },
  {
    component: 'FoundationBricks',
    role: 'Métaphore de fondations pour expliquer une architecture d’idées.',
    source: './sources/specific/architecture-tools',
    type: 'specific',
  },
  {
    component: 'ToolboxTray',
    role: 'Plateau d’outils pour regrouper des ressources ou leviers.',
    source: './sources/specific/architecture-tools',
    type: 'specific',
  },
  {
    component: 'ArchiveDrawer',
    role: 'Tiroir d’archive pour illustrer le tri ou la conservation.',
    source: './sources/specific/architecture-tools',
    type: 'specific',
  },
  {
    component: 'MaintenanceLog',
    role: 'Journal de maintenance pour suivre des ajustements récurrents.',
    source: './sources/specific/architecture-tools',
    type: 'specific',
  },
  {
    component: 'AttentionBattery',
    role: 'Visualisation d’un niveau d’attention ou d’énergie mentale.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'FocusBubble',
    role: 'Bulle de focus pour représenter un espace de concentration.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'DigitalSunset',
    role: 'Rituel visuel de ralentissement numérique.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'MindfulBreathing',
    role: 'Exercice visuel de respiration ou de pause consciente.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'NotificationSieve',
    role: 'Tamis à notifications pour illustrer le filtrage attentionnel.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'GratitudeSky',
    role: 'Visualisation poétique d’un exercice de gratitude.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'SilencePlayer',
    role: 'Lecteur métaphorique pour introduire une pause ou du silence.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'SocialBattery',
    role: 'Indicateur de batterie sociale ou relationnelle.',
    source: './sources/specific/attention-tools',
    type: 'specific',
  },
  {
    component: 'DigitalComposter',
    role: 'Composteur numérique pour transformer ou éliminer des contenus.',
    source: './sources/specific/filtering-tools',
    type: 'specific',
  },
  {
    component: 'UnfollowScale',
    role: 'Échelle de décision pour se désabonner ou réduire un flux.',
    source: './sources/specific/filtering-tools',
    type: 'specific',
  },
  {
    component: 'ParetoProgressBar',
    role: 'Barre de progression inspirée du principe de Pareto.',
    source: './sources/specific/filtering-tools',
    type: 'specific',
  },
  {
    component: 'RealityCheckGrid',
    role: 'Grille de vérification pour confronter une intuition au réel.',
    source: './sources/specific/filtering-tools',
    type: 'specific',
  },
  {
    component: 'ImpactEffortPlot',
    role: 'Matrice impact/effort pour prioriser des actions.',
    source: './sources/specific/priority-tools',
    type: 'specific',
  },
  {
    component: 'MicroStepLadder',
    role: 'Échelle de micro-pas pour rendre une action plus accessible.',
    source: './sources/specific/priority-tools',
    type: 'specific',
  },
  {
    component: 'DecisionFunnel',
    role: 'Entonnoir de décision pour réduire des options.',
    source: './sources/specific/priority-tools',
    type: 'specific',
  },
  {
    component: 'MindsetFlipper',
    role: 'Bascule de perspective pour reformuler une croyance.',
    source: './sources/specific/learning-tools',
    type: 'specific',
  },
  {
    component: 'BenefitSlider',
    role: 'Curseur de bénéfices pour comparer deux perceptions.',
    source: './sources/specific/learning-tools',
    type: 'specific',
  },
  {
    component: 'DailyEnergyFlow',
    role: 'Flux d’énergie quotidienne pour visualiser des moments clés.',
    source: './sources/specific/productivity-tools',
    type: 'specific',
  },
  {
    component: 'CourseModulePath',
    role: 'Parcours de modules pour structurer une progression.',
    source: './sources/specific/productivity-tools',
    type: 'specific',
  },
  {
    component: 'ConceptConstellation',
    role: 'Constellation de concepts pour relier des idées.',
    source: './sources/specific/structural-tools',
    type: 'specific',
  },
  {
    component: 'SignalTuner',
    role: 'Réglage de signal pour illustrer le filtrage ou l’accordage.',
    source: './sources/specific/structural-tools',
    type: 'specific',
  },
  {
    component: 'EntropySlider',
    role: 'Curseur d’entropie pour visualiser ordre et dispersion.',
    source: './sources/specific/structural-tools',
    type: 'specific',
  },
  {
    component: 'SalamiSlicer',
    role: 'Découpage salami pour fragmenter une tâche complexe.',
    source: './sources/specific/cognitive-tools',
    type: 'specific',
  },
  {
    component: 'FiveWhysExcavator',
    role: 'Exploration des cinq pourquoi pour remonter à une cause.',
    source: './sources/specific/cognitive-tools',
    type: 'specific',
  },
  {
    component: 'DecisionTree',
    role: 'Arbre de décision pour guider un choix.',
    source: './sources/specific/cognitive-tools',
    type: 'specific',
  },
  {
    component: 'ZenBundleCard',
    role: 'Carte d’offre bundle orientée conversion douce.',
    source: './sources/business/business-cards',
    type: 'business',
  },
  {
    component: 'SerenityBooking',
    role: 'Bloc de réservation ou prise de rendez-vous.',
    source: './sources/business/business-cards',
    type: 'business',
  },
  {
    component: 'KindnessWall',
    role: 'Mur de preuve sociale ou témoignages bienveillants.',
    source: './sources/business/business-cards',
    type: 'business',
  },
  {
    component: 'FreebieMagnet',
    role: 'Aimant à ressource gratuite pour capter l’intérêt.',
    source: './sources/business/business-cards',
    type: 'business',
  },
  {
    component: 'ContentCooker',
    role: 'Outil métaphorique pour préparer ou recycler du contenu.',
    source: './sources/business/marketing-tools',
    type: 'business',
  },
  {
    component: 'IdealClientRadar',
    role: 'Radar de client idéal pour clarifier une cible.',
    source: './sources/business/marketing-tools',
    type: 'business',
  },
  {
    component: 'NurtureSequence',
    role: 'Séquence de nurturing ou relation avant conversion.',
    source: './sources/business/marketing-tools',
    type: 'business',
  },
  {
    component: 'GratitudeReceipt',
    role: 'Reçu de gratitude pour matérialiser une preuve ou un merci.',
    source: './sources/business/marketing-tools',
    type: 'business',
  },
] as const satisfies readonly EditorialComponentRegistryItem[]

export type EditorialComponentRegistryEntry = (typeof editorialComponentsRegistry)[number]
export type EditorialComponentName = EditorialComponentRegistryEntry['component']
