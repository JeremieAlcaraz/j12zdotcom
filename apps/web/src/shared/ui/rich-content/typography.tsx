import type { CSSProperties, ElementType, ReactNode } from 'react'

type InlineTypographyProps = {
  children: ReactNode
}

type BlockTypographyProps = {
  children: ReactNode
}

type StrongVariant = 'default' | 'key' | 'warning'
type EmphasisVariant = 'default' | 'soft' | 'marker'
type TermVariant = 'default' | 'subtle'
type HeadingVariant = 'hero' | 'section' | 'subsection'
type ParagraphVariant = 'body' | 'lead' | 'muted'
type TextVariant = 'body' | 'caption' | 'muted'

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
type EmphasisTag = 'em' | 'i' | 'span'
type TextTag = 'span' | 'p' | 'small'

const strongStyles: Record<StrongVariant, CSSProperties> = {
  default: {
    color: 'var(--prose-heading)',
    fontWeight: 700,
  },
  key: {
    color: 'var(--blog-text)',
    fontWeight: 800,
    textDecoration: 'underline',
    textDecorationColor: 'var(--blog-salmon-border)',
    textUnderlineOffset: '0.18em',
  },
  warning: {
    color: 'var(--ds-warning)',
    fontWeight: 800,
  },
}

const emphasisStyles: Record<EmphasisVariant, CSSProperties> = {
  default: {
    color: 'inherit',
    fontFamily: 'Playfair Display, Georgia, serif',
    fontStyle: 'italic',
  },
  soft: {
    color: 'var(--blog-text-muted)',
    fontFamily: 'Playfair Display, Georgia, serif',
    fontStyle: 'italic',
  },
  marker: {
    color: 'var(--blog-text)',
    fontStyle: 'normal',
    fontWeight: 650,
    backgroundColor: 'var(--blog-salmon-bg)',
    boxDecorationBreak: 'clone',
    WebkitBoxDecorationBreak: 'clone',
    borderRadius: '0.3em',
    paddingInline: '0.18em',
  },
}

const termStyles: Record<TermVariant, CSSProperties> = {
  default: {
    color: 'var(--blog-sky-ink)',
    fontWeight: 700,
    fontStyle: 'normal',
    textDecoration: 'underline',
    textDecorationStyle: 'dotted',
    textDecorationColor: 'var(--blog-sky-border)',
    textUnderlineOffset: '0.18em',
  },
  subtle: {
    color: 'var(--blog-text)',
    fontWeight: 650,
    fontStyle: 'italic',
    textDecoration: 'underline',
    textDecorationColor: 'var(--blog-sky-border)',
    textUnderlineOffset: '0.18em',
  },
}

const headingStyles: Record<HeadingVariant, CSSProperties> = {
  hero: {
    margin: '2.2rem 0 1rem',
    color: 'var(--prose-heading)',
    fontFamily: 'Playfair Display, Georgia, serif',
    fontSize: 'clamp(2.15rem, 5vw, 3.2rem)',
    fontWeight: 800,
    letterSpacing: '-0.035em',
    lineHeight: 1.08,
  },
  section: {
    margin: '2.1rem 0 0.85rem',
    color: 'var(--prose-heading)',
    fontFamily: 'Playfair Display, Georgia, serif',
    fontSize: 'clamp(1.45rem, 3vw, 2.1rem)',
    fontWeight: 750,
    letterSpacing: '-0.025em',
    lineHeight: 1.16,
  },
  subsection: {
    margin: '1.55rem 0 0.65rem',
    color: 'var(--blog-text)',
    fontFamily: 'Nunito, Inter, sans-serif',
    fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)',
    fontWeight: 800,
    letterSpacing: '-0.015em',
    lineHeight: 1.28,
  },
}

const paragraphStyles: Record<ParagraphVariant, CSSProperties> = {
  body: {
    margin: '0 0 1rem',
    color: 'var(--prose-body)',
    fontSize: '1rem',
    lineHeight: 1.75,
  },
  lead: {
    margin: '0 0 1.15rem',
    color: 'var(--prose-muted)',
    fontFamily: 'Playfair Display, Georgia, serif',
    fontSize: 'clamp(1.18rem, 2.4vw, 1.45rem)',
    lineHeight: 1.62,
  },
  muted: {
    margin: '0 0 0.9rem',
    color: 'var(--blog-text-muted)',
    fontSize: '0.95rem',
    lineHeight: 1.7,
  },
}

const textStyles: Record<TextVariant, CSSProperties> = {
  body: {
    margin: '0 0 0.8rem',
    color: 'var(--blog-text)',
    fontSize: '0.95em',
    lineHeight: 1.6,
  },
  caption: {
    margin: '0 0 0.8rem',
    color: 'var(--blog-text-light)',
    fontSize: '0.82em',
    fontStyle: 'italic',
    lineHeight: 1.5,
  },
  muted: {
    margin: '0 0 0.8rem',
    color: 'var(--blog-text-muted)',
    fontSize: '0.9em',
    lineHeight: 1.55,
  },
}

export const ContentStrong = ({ children, variant = 'default' }: InlineTypographyProps & { variant?: StrongVariant }) => {
  return <strong style={strongStyles[variant]}>{children}</strong>
}

export const ContentEmphasis = ({
  children,
  variant = 'default',
  as = 'em',
}: InlineTypographyProps & { variant?: EmphasisVariant; as?: EmphasisTag }) => {
  const Tag = as as ElementType
  return <Tag style={emphasisStyles[variant]}>{children}</Tag>
}

export const ContentTerm = ({ children, variant = 'default' }: InlineTypographyProps & { variant?: TermVariant }) => {
  return <span style={termStyles[variant]}>{children}</span>
}

export const ContentHeading = ({
  children,
  level = 2,
  variant = 'section',
}: BlockTypographyProps & { level?: HeadingLevel; variant?: HeadingVariant }) => {
  const Tag = `h${level}` as ElementType
  return <Tag style={headingStyles[variant]}>{children}</Tag>
}

export const ContentParagraph = ({ children, variant = 'body' }: BlockTypographyProps & { variant?: ParagraphVariant }) => {
  return <p style={paragraphStyles[variant]}>{children}</p>
}

export const ContentText = ({
  children,
  variant = 'body',
  as = 'span',
}: BlockTypographyProps & { variant?: TextVariant; as?: TextTag }) => {
  const Tag = as as ElementType
  return <Tag style={textStyles[variant]}>{children}</Tag>
}
