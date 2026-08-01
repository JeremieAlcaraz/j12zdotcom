import React from 'react'
import type { CoverFormat, Event } from '../../types/event'
import { BackgroundLayer } from './BackgroundLayer'
import { CalendarIcon } from './CalendarIcon'
import { MascotLayer } from './MascotLayer'
import { MetaIcon, type MetaIconName } from './MetaIcon'
import { TextLayer } from './TextLayer'
import { fitMetaText } from './metaTextFit'

interface CoverSVGProps {
  event: Event
  format?: CoverFormat
  className?: string
  style?: React.CSSProperties
  svgRef?: React.RefObject<SVGSVGElement | null>
}

const MONTH_INDEX: Record<string, number> = {
  JAN: 0,
  FEV: 1,
  FEB: 1,
  MAR: 2,
  AVR: 3,
  APR: 3,
  MAI: 4,
  MAY: 4,
  JUN: 5,
  JUL: 6,
  AOU: 7,
  AUG: 7,
  SEP: 8,
  OCT: 9,
  NOV: 10,
  DEC: 11,
}

const WEEKDAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
type MetaRow = { icon: MetaIconName; label: string; compactLabel?: string }
const FORMAT_CANVAS: Record<CoverFormat, { width: number; height: number }> = {
  og: { width: 1200, height: 630 },
  card: { width: 1200, height: 900 },
}
type FormatLayout = {
  mascot: { x: number; y: number; width: number; height: number; facing: 'left' | 'right' }
  text: { x: number; y: number; maxWidth: number }
  textStyle: { titleFontSize: number; minTitleFontSize: number; maxTitleLines: number; typeFontSize: number }
  calendar: { x: number; y: number; size: number }
  meta: {
    x: number
    y: number
    rowWidth: number
    rowHeight: number
    rowGap: number
    iconInset: number
    labelInset: number
    rightPadding: number
    iconFontSize: number
    labelFontSize: number
    minLabelFontSize: number
  }
}

const FORMAT_LAYOUTS: Record<CoverFormat, FormatLayout> = {
  og: {
    mascot: { x: -30, y: 200, width: 420, height: 420, facing: 'right' },
    text: { x: 360, y: 200, maxWidth: 500 },
    textStyle: { titleFontSize: 72, minTitleFontSize: 56, maxTitleLines: 3, typeFontSize: 22 },
    calendar: { x: 1020, y: 40, size: 0.9 },
    meta: {
      x: 920,
      y: 188,
      rowWidth: 270,
      rowHeight: 56,
      rowGap: 14,
      iconInset: 18,
      labelInset: 54,
      rightPadding: 18,
      iconFontSize: 22,
      labelFontSize: 20,
      minLabelFontSize: 16,
    },
  },
  card: {
    mascot: { x: 585, y: 250, width: 650, height: 650, facing: 'left' },
    text: { x: 80, y: 180, maxWidth: 560 },
    textStyle: { titleFontSize: 80, minTitleFontSize: 56, maxTitleLines: 3, typeFontSize: 22 },
    calendar: { x: 960, y: 70, size: 1.2 },
    meta: {
      x: 80,
      y: 586,
      rowWidth: 500,
      rowHeight: 64,
      rowGap: 16,
      iconInset: 18,
      labelInset: 54,
      rightPadding: 18,
      iconFontSize: 26,
      labelFontSize: 24,
      minLabelFontSize: 18,
    },
  },
}

function getWeekday(meta: Event['meta']): string | undefined {
  if (meta.weekday?.trim()) return meta.weekday.trim()
  if (!meta.year) return undefined
  const day = Number.parseInt(meta.day, 10)
  const month = MONTH_INDEX[meta.month.toUpperCase()]
  const year = Number.parseInt(meta.year, 10)

  if (Number.isNaN(day) || Number.isNaN(year) || month === undefined) return undefined
  const date = new Date(year, month, day)
  if (Number.isNaN(date.getTime())) return undefined
  return WEEKDAYS_FR[date.getDay()]
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const WEEKDAY_SHORT_FR: Record<string, string> = {
  Dimanche: 'Dim.',
  Lundi: 'Lun.',
  Mardi: 'Mar.',
  Mercredi: 'Mer.',
  Jeudi: 'Jeu.',
  Vendredi: 'Ven.',
  Samedi: 'Sam.',
}

const MONTH_LABELS_FR: Record<string, string> = {
  JAN: 'Janvier',
  FEV: 'Février',
  FEB: 'Février',
  MAR: 'Mars',
  AVR: 'Avril',
  APR: 'Avril',
  MAI: 'Mai',
  MAY: 'Mai',
  JUN: 'Juin',
  JUL: 'Juillet',
  AOU: 'Août',
  AUG: 'Août',
  SEP: 'Septembre',
  OCT: 'Octobre',
  NOV: 'Novembre',
  DEC: 'Décembre',
}

const MONTH_LABELS_SHORT_FR: Record<string, string> = {
  JAN: 'janv.',
  FEV: 'févr.',
  FEB: 'févr.',
  MAR: 'mars',
  AVR: 'avr.',
  APR: 'avr.',
  MAI: 'mai',
  MAY: 'mai',
  JUN: 'juin',
  JUL: 'juil.',
  AOU: 'août',
  AUG: 'août',
  SEP: 'sept.',
  OCT: 'oct.',
  NOV: 'nov.',
  DEC: 'déc.',
}

function extractCity(location?: string): string | undefined {
  if (!location) return undefined
  const normalized = location.trim()
  if (!normalized) return undefined
  return normalized.split(/[|,/]/)[0]?.trim() || normalized
}

function buildDateBadge(meta: Event['meta']): MetaRow {
  const weekday = getWeekday(meta) ?? 'Date'
  const dayNum = Number.parseInt(meta.day, 10)
  const day = Number.isFinite(dayNum) ? String(dayNum).padStart(2, '0') : meta.day
  const monthKey = meta.month.toUpperCase()
  const month = MONTH_LABELS_FR[monthKey] ?? meta.month
  const shortWeekday = WEEKDAY_SHORT_FR[weekday] ?? weekday
  const shortMonth = MONTH_LABELS_SHORT_FR[monthKey] ?? month
  const time = meta.time?.trim() || '--h--'

  return {
    icon: 'calendar',
    label: `${weekday} ${day} ${month} à ${time}`,
    compactLabel: `${shortWeekday} ${day} ${shortMonth} · ${time}`,
  }
}

function buildModeBadge(meta: Event['meta']): MetaRow {
  const formatKey = normalize(meta.format ?? '')
  const isOnline =
    formatKey.includes('online') ||
    formatKey.includes('en ligne') ||
    formatKey.includes('remote') ||
    formatKey.includes('distanc')

  if (isOnline) {
    return {
      icon: 'online',
      label: 'En ligne - Google Meet',
      compactLabel: 'En ligne · Google Meet',
    }
  }

  const city = extractCity(meta.location) || 'Ville'
  return {
    icon: 'location',
    label: `En présentiel - ${city}`,
    compactLabel: `À ${city}`,
  }
}

function buildMetaRows(meta: Event['meta']): MetaRow[] {
  return [buildDateBadge(meta), buildModeBadge(meta)]
}

export function CoverSVG({ event, format = 'og', className, style, svgRef }: CoverSVGProps) {
  const canvas = FORMAT_CANVAS[format]
  const layout = FORMAT_LAYOUTS[format]
  const metaRows = buildMetaRows(event.meta)
  const sidebarX = layout.meta.x
  const rowY = layout.meta.y
  const rowHeight = layout.meta.rowHeight
  const rowGap = layout.meta.rowGap
  const rowWidth = layout.meta.rowWidth

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${canvas.width} ${canvas.height}`}
      width={String(canvas.width)}
      height={String(canvas.height)}
      className={className}
      style={{ display: 'block', ...style }}
    >
      <BackgroundLayer width={canvas.width} height={canvas.height} />

      <MascotLayer
        posture={event.mascot?.posture ?? 'pointing'}
        x={layout.mascot.x}
        y={layout.mascot.y}
        width={layout.mascot.width}
        height={layout.mascot.height}
        facing={layout.mascot.facing}
      />

      <TextLayer
        title={event.title}
        eventType={event.type}
        x={layout.text.x}
        y={layout.text.y}
        maxWidth={layout.text.maxWidth}
        titleFontSize={layout.textStyle.titleFontSize}
        minTitleFontSize={layout.textStyle.minTitleFontSize}
        maxTitleLines={layout.textStyle.maxTitleLines}
        typeFontSize={layout.textStyle.typeFontSize}
      />

      <CalendarIcon
        day={event.meta.day}
        month={event.meta.month}
        x={layout.calendar.x}
        y={layout.calendar.y}
        size={layout.calendar.size}
      />

      {metaRows.length > 0 && (
        <g id="meta-strip">
          {metaRows.map((row, idx) => {
            const y = rowY + idx * (rowHeight + rowGap)
            const maxLabelWidth = rowWidth - layout.meta.labelInset - layout.meta.rightPadding
            let renderedLabel = row.label
            let labelFit = fitMetaText({
              label: renderedLabel,
              preferredFontSize: layout.meta.labelFontSize,
              minFontSize: layout.meta.minLabelFontSize,
              maxWidth: maxLabelWidth,
            })

            if (labelFit.textLength && row.compactLabel) {
              renderedLabel = row.compactLabel
              labelFit = fitMetaText({
                label: renderedLabel,
                preferredFontSize: layout.meta.labelFontSize,
                minFontSize: layout.meta.minLabelFontSize,
                maxWidth: maxLabelWidth,
              })
            }

            return (
              <g key={`${row.icon}-${row.label}-${idx}`}>
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values={`0 0; 0 ${idx % 2 === 0 ? -2 : 2}; 0 0`}
                  dur={`${4.2 + idx * 0.45}s`}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.92;1;0.92"
                  dur={`${4.2 + idx * 0.45}s`}
                  repeatCount="indefinite"
                />
                <rect
                  x={sidebarX}
                  y={y}
                  width={rowWidth}
                  height={rowHeight}
                  rx={21}
                  fill="#ffffff"
                  opacity="0.95"
                />
                <MetaIcon
                  name={row.icon}
                  x={sidebarX + layout.meta.iconInset}
                  y={y + rowHeight / 2}
                  size={layout.meta.iconFontSize}
                />
                <text
                  x={sidebarX + layout.meta.labelInset}
                  y={y + rowHeight / 2}
                  fill="#4b2b7c"
                  fontSize={labelFit.fontSize}
                  fontFamily="system-ui, sans-serif"
                  fontWeight="700"
                  dominantBaseline="middle"
                  textLength={labelFit.textLength}
                  lengthAdjust={labelFit.textLength ? 'spacingAndGlyphs' : undefined}
                >
                  {renderedLabel}
                </text>
              </g>
            )
          })}
        </g>
      )}
    </svg>
  )
}
