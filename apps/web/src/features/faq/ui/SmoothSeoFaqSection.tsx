import FaqAccordionIsland, { type FaqAccordionIslandProps } from '@features/faq/islands/FaqAccordionIsland'

export type SmoothSeoFaqItem = FaqAccordionIslandProps['items'][number]
export type SmoothSeoFaqSectionProps = FaqAccordionIslandProps

export function SmoothSeoFaqSection(props: SmoothSeoFaqSectionProps) {
  return <FaqAccordionIsland {...props} />
}

export default SmoothSeoFaqSection
