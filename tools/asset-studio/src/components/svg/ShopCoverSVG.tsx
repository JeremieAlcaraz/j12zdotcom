import React from 'react'
import { BackgroundLayer } from './BackgroundLayer'
import type { ShopCoverSpec, ShopCoverPreset, ShopCoverFormat } from '../../types/shop-cover'

type ShopCoverSVGProps = {
  spec: ShopCoverSpec
  svgRef?: React.Ref<SVGSVGElement>
  className?: string
  style?: React.CSSProperties
}

const DIMENSIONS: Record<ShopCoverFormat, { width: number; height: number }> = {
  portrait: { width: 1200, height: 1500 },
  square: { width: 1200, height: 1200 },
  hero: { width: 1600, height: 900 },
  calendar: { width: 1600, height: 900 },
}

function getPresetLabel(preset: ShopCoverPreset): string {
  if (preset === 'template') return 'Template'
  if (preset === 'ticket') return 'Ticket'
  return 'Service'
}

function wrapTitle(title: string, maxPerLine = 22): string[] {
  const words = title.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length <= maxPerLine) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)

  return lines.slice(0, 3)
}

function fallbackImageBlock(width: number, height: number) {
  return (
    <g>
      <rect x={0} y={0} width={width} height={height} rx={30} fill="#ffffff" opacity="0.86" />
      <path
        d={`M 0 ${height * 0.74} C ${width * 0.2} ${height * 0.62}, ${width * 0.34} ${height * 0.92}, ${width * 0.5} ${height * 0.8} C ${width * 0.67} ${height * 0.66}, ${width * 0.76} ${height * 0.88}, ${width} ${height * 0.7} L ${width} ${height} L 0 ${height} Z`}
        fill="#e9d5ff"
        opacity="0.95"
      />
      <circle cx={width * 0.76} cy={height * 0.26} r={Math.min(width, height) * 0.1} fill="#fbcfe8" opacity="0.85" />
      <text x={width / 2} y={height / 2} textAnchor="middle" fill="#6d28d9" fontSize={34} fontWeight={700} fontFamily="Inter, system-ui, sans-serif">
        Ajoute une image source
      </text>
    </g>
  )
}

function imageFrame(spec: ShopCoverSpec, box: { x: number; y: number; width: number; height: number }) {
  return (
    <g transform={`translate(${box.x}, ${box.y})`}>
      <rect
        x={-8}
        y={-8}
        width={box.width + 16}
        height={box.height + 16}
        rx={40}
        fill="#4c1d95"
        opacity="0.12"
      />
      <rect x={0} y={0} width={box.width} height={box.height} rx={30} fill="#ffffff" opacity="0.96" />
      <clipPath id={`clip-${spec.slug}-${spec.variant}`}>
        <rect x={0} y={0} width={box.width} height={box.height} rx={30} />
      </clipPath>
      <g clipPath={`url(#clip-${spec.slug}-${spec.variant})`}>
        {spec.imageDataUri ? (
          <image href={spec.imageDataUri} x={0} y={0} width={box.width} height={box.height} preserveAspectRatio="xMidYMid slice" />
        ) : (
          fallbackImageBlock(box.width, box.height)
        )}
      </g>
    </g>
  )
}

function renderPreset(spec: ShopCoverSpec, width: number, height: number) {
  const titleLines = wrapTitle(spec.title, width > 1300 ? 26 : 22)
  const label = getPresetLabel(spec.preset)

  if (spec.preset === 'template') {
    return (
      <g>
        <rect x={width * 0.06} y={height * 0.08} width={width * 0.88} height={height * 0.68} rx={44} fill="#ffffff" opacity="0.5" />
        {imageFrame(spec, {
          x: width * 0.1,
          y: height * 0.12,
          width: width * 0.8,
          height: height * 0.56,
        })}

        <text x={width * 0.1} y={height * 0.8} fill="#6d28d9" fontSize={34} fontWeight={700} fontFamily="Inter, system-ui, sans-serif">
          {label}
        </text>

        {titleLines.map((line, idx) => (
          <text
            key={`${line}-${idx}`}
            x={width * 0.1}
            y={height * (0.855 + idx * 0.055)}
            fill="#2e1065"
            fontSize={Math.max(42, Math.floor(width * 0.042))}
            fontWeight={800}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  if (spec.preset === 'ticket') {
    return (
      <g>
        <rect
          x={width * 0.1}
          y={height * 0.14}
          width={width * 0.8}
          height={height * 0.48}
          rx={40}
          fill="#ffffff"
          opacity="0.92"
          stroke="#c4b5fd"
          strokeWidth={6}
          strokeDasharray="20 16"
        />
        <circle cx={width * 0.1} cy={height * 0.38} r={24} fill="#fdf4ff" />
        <circle cx={width * 0.9} cy={height * 0.38} r={24} fill="#fdf4ff" />

        <text x={width * 0.16} y={height * 0.28} fill="#7e22ce" fontSize={30} fontWeight={700} fontFamily="Inter, system-ui, sans-serif">
          Ticket Violet
        </text>
        <text x={width * 0.16} y={height * 0.42} fill="#3b0764" fontSize={64} fontWeight={900} fontFamily="Inter, system-ui, sans-serif">
          25€
        </text>

        {spec.imageDataUri &&
          imageFrame(spec, {
            x: width * 0.58,
            y: height * 0.2,
            width: width * 0.26,
            height: height * 0.34,
          })}

        {titleLines.slice(0, 2).map((line, idx) => (
          <text
            key={`${line}-${idx}`}
            x={width * 0.12}
            y={height * (0.78 + idx * 0.07)}
            fill="#2e1065"
            fontSize={Math.max(42, Math.floor(width * 0.042))}
            fontWeight={800}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  // service
  return (
    <g>
      <rect x={width * 0.06} y={height * 0.08} width={width * 0.88} height={height * 0.78} rx={50} fill="#ffffff" opacity="0.58" />
      <ellipse cx={width * 0.24} cy={height * 0.28} rx={width * 0.18} ry={height * 0.13} fill="#ffffff" opacity="0.55" />
      <ellipse cx={width * 0.82} cy={height * 0.2} rx={width * 0.12} ry={height * 0.09} fill="#fce7f3" opacity="0.82" />

      {spec.imageDataUri &&
        imageFrame(spec, {
          x: width * 0.58,
          y: height * 0.16,
          width: width * 0.3,
          height: height * 0.42,
        })}

      <text x={width * 0.11} y={height * 0.24} fill="#7e22ce" fontSize={30} fontWeight={700} fontFamily="Inter, system-ui, sans-serif">
        {label}
      </text>

      {titleLines.map((line, idx) => (
        <text
          key={`${line}-${idx}`}
          x={width * 0.11}
          y={height * (0.34 + idx * 0.075)}
          fill="#2e1065"
          fontSize={Math.max(44, Math.floor(width * 0.043))}
          fontWeight={850}
          fontFamily="Inter, system-ui, sans-serif"
        >
          {line}
        </text>
      ))}

      <rect x={width * 0.11} y={height * 0.67} width={width * 0.42} height={10} rx={8} fill="#c4b5fd" opacity="0.62" />
      <rect x={width * 0.11} y={height * 0.71} width={width * 0.34} height={10} rx={8} fill="#ddd6fe" opacity="0.75" />
      <rect x={width * 0.11} y={height * 0.75} width={width * 0.28} height={10} rx={8} fill="#ede9fe" opacity="0.85" />
    </g>
  )
}

export function ShopCoverSVG({ spec, svgRef, className, style }: ShopCoverSVGProps) {
  const { width, height } = DIMENSIONS[spec.format]

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={{ display: 'block', width: '100%', height: 'auto', ...style }}
    >
      <BackgroundLayer width={width} height={height} />
      {renderPreset(spec, width, height)}
    </svg>
  )
}
