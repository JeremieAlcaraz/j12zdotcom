import type { MouseEvent } from 'react'
import type { ShopProduct } from '@features/shop/model/types'
import { Eye } from 'lucide-react'

function getImageAspectRatio(product: ShopProduct): string {
  const { type, subtitle, categories, offerType } = product
  if (offerType === 'ticket') return 'aspect-[2/1]'
  if (type === 'service') return 'aspect-[4/3]'
  if (subtitle.includes('Bundle') || subtitle.includes('Second Cerveau') || categories.includes('notion')) return 'aspect-[4/3]'
  if (subtitle.includes('prompts') || subtitle.includes('Prompts') || subtitle.includes('sonore') || subtitle.includes('Musique')) return 'aspect-[2/1]'
  return 'aspect-[3/2]'
}

function getCategoryLabel(product: ShopProduct): string {
  const { type, categories, subtitle, offerType } = product
  if (offerType === 'ticket') return 'Ticket'
  if (type === 'service') {
    if (offerType === 'integration') return 'Intégration'
    if (offerType === 'formation' || subtitle.toLowerCase().includes('formation')) return 'Formation'
    if (offerType === 'coaching' || subtitle.includes('Accompagnement')) return 'Coaching 1:1'
    if (offerType === 'ateliers' || subtitle.includes('Atelier')) return 'Atelier'
    if (categories.includes('ai')) return 'Agent IA'
    return 'Service'
  }
  if (subtitle.includes('Template') || categories.includes('notion')) return 'Template Notion'
  if (subtitle.includes('prompts') || subtitle.includes('Prompts')) return 'Pack Prompts'
  if (subtitle.includes('sonore') || subtitle.includes('Musique')) return 'Musique'
  if (categories.includes('automatisation')) return 'Automatisation'
  if (categories.includes('ai')) return 'Outil IA'
  return 'Outil Digital'
}

const CATEGORY_LABEL: Record<string, string> = {
  notion: 'Notion',
  automatisation: 'Automatisation',
  ai: 'IA',
  sante: 'Santé',
  'prendre-soin': 'Bien-être',
}

function getTags(product: ShopProduct): string[] {
  const { subtitle, type, categories, offerType } = product
  let tags: string[]

  if (offerType === 'formation' || subtitle.toLowerCase().includes('formation')) {
    tags = ['Formation', 'Pratique', 'Sur-mesure', 'Accompagnement']
  } else if (offerType === 'integration') {
    tags = ['Notion', 'n8n', 'Clé en main']
  } else if (offerType === 'coaching') {
    tags = ['Coaching', '1:1', 'Notion']
  } else if (offerType === 'ticket') {
    tags = ['Événement', 'En ligne']
  } else if (subtitle.includes('Template') || subtitle.includes('Notion')) {
    tags = ['Notion', 'Template', 'Productivité', 'Organisation']
  } else if (subtitle.includes('prompts') || subtitle.includes('Prompts')) {
    tags = ['Prompts', 'IA', 'ChatGPT', 'Claude']
  } else if (subtitle.includes('sonore') || subtitle.includes('Musique')) {
    tags = ['Musique', 'Focus', 'Ambiance', 'Lo-fi']
  } else if (subtitle.includes('Boite') || subtitle.includes('outils')) {
    tags = ['Outils', 'Productivité', 'Digital', 'No-code']
  } else if (subtitle.includes('Accompagnement')) {
    tags = ['Coaching', '1:1', 'Bienveillant', 'Async']
  } else if (subtitle.includes('Atelier')) {
    tags = ['Atelier', 'Live', 'Groupe', 'Pratique']
  } else if (type === 'service') {
    tags = ['Accompagnement', 'Personnalisé', 'Sur-mesure']
  } else {
    tags = ['Productivité', 'Digital', 'Douceur']
  }

  for (const cat of categories) {
    const label = CATEGORY_LABEL[cat]
    if (label && !tags.includes(label)) tags.push(label)
  }

  return tags.slice(0, 3)
}

export type ProductCardProps = {
  product: ShopProduct
  onClick: (product: ShopProduct) => void
  onHoverStart: (product: ShopProduct) => void
  onHoverEnd: () => void
}

// Un vrai lien : explorable, ouvrable dans un nouvel onglet. Le clic simple reste une navigation SPA
// (il remonte jusqu'à la carte).
const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    event.stopPropagation()
    return
  }
  event.preventDefault()
}

export const ProductCard = ({
  product,
  onClick,
  onHoverStart,
  onHoverEnd,
}: ProductCardProps) => {
  const categoryLabel = getCategoryLabel(product)
  const tags = getTags(product)
  const imageRatio = getImageAspectRatio(product)
  const ticketVisualStyle =
    product.offerType === 'ticket'
      ? { objectFit: 'contain' as const, backgroundColor: 'var(--shop-surface-2)', padding: '0.25rem' }
      : undefined

  return (
    <section
      className="shop-new-card"
      onClick={() => onClick(product)}
      onMouseEnter={() => onHoverStart(product)}
      onMouseLeave={onHoverEnd}
      data-hoverable
    >
      <div className="shop-new-card__thumbnail-stack">
        <img
          src={product.cover}
          alt=""
          width={400}
          height={210}
          className={imageRatio}
          style={ticketVisualStyle}
        />
      </div>
      <p className="shop-new-card__category">{categoryLabel}</p>
      <h3 className="shop-new-card__heading">{product.title}</h3>
      <p className="shop-new-card__price">{product.price}</p>
      <p className="shop-new-card__description">{product.subtitle}</p>
      <ul className="shop-new-card__tag-list">
        {tags.map((tag) => (
          <li key={tag} className="shop-new-card__tag">
            {tag}
          </li>
        ))}
      </ul>
      <div className="shop-new-card__button-wrap">
        <a
          href={`/shop/${product.slug}`}
          className="shop-new-card__button"
          onClick={handleLinkClick}
        >
          <Eye size={16} aria-hidden="true" />
          {product.ctaLabel ?? (product.type === 'service' ? 'Voir le service' : 'Voir le produit')}
        </a>
      </div>
    </section>
  )
}
