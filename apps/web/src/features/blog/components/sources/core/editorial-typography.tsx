import type { CSSProperties, ElementType, ReactNode } from 'react'

type InlineTypographyProps = {
  children: ReactNode
}

type StrongVariant = 'default' | 'key' | 'warning'
type EmphasisVariant = 'default' | 'soft' | 'marker'
type TermVariant = 'default' | 'subtle'

type EmphasisTag = 'em' | 'i' | 'span'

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
    color: 'var(--blog-sky)',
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

export const Strong = ({ children, variant = 'default' }: InlineTypographyProps & { variant?: StrongVariant }) => {
  return <strong style={strongStyles[variant]}>{children}</strong>
}

export const Emphasis = ({
  children,
  variant = 'default',
  as = 'em',
}: InlineTypographyProps & { variant?: EmphasisVariant; as?: EmphasisTag }) => {
  const Tag = as as ElementType
  return <Tag style={emphasisStyles[variant]}>{children}</Tag>
}

export const Term = ({ children, variant = 'default' }: InlineTypographyProps & { variant?: TermVariant }) => {
  return <span style={termStyles[variant]}>{children}</span>
}
