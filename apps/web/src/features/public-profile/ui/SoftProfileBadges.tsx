import {
  Activity,
  Award,
  Book,
  Box,
  Coffee,
  Feather,
  Heart,
  Layers,
  PenTool,
  Shield,
  Star,
  Target,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import type { PublicProfileBadgeDto } from "@jeremie/domain"

export type SoftBadge = {
  id: string
  label: string
  icon: LucideIcon
  shape: "trophy" | "medal" | "shield" | "hexagon" | "gem" | "rosette"
  material: "gold" | "sand" | "slate" | "rose" | "sage"
  assetKey?: string
  assetSrc?: string
}

type SoftBadgeVisual = Pick<SoftBadge, "icon" | "shape" | "material">

const PUBLIC_BADGE_VISUALS: Record<string, SoftBadgeVisual> = {
  "ticket-rose-x2": { icon: Star, shape: "rosette", material: "rose" },
  "profile-completed": { icon: Shield, shape: "shield", material: "sage" },
  "event-participant": { icon: Heart, shape: "medal", material: "gold" },
  "workshop-regular": { icon: Coffee, shape: "hexagon", material: "sand" },
  "shared-testimonial": { icon: Feather, shape: "gem", material: "slate" },
} as const

const DEFAULT_PUBLIC_BADGE_VISUAL: SoftBadgeVisual = { icon: Award, shape: "shield", material: "sage" }

const PUBLIC_BADGE_ASSET_SOURCES: Record<string, string> = {
  "badge-ticket-clean-layered": "/badges/badge-ticket-clean-layered.svg",
} as const

function resolvePublicBadgeAssetSrc(assetKey: string | undefined): string | undefined {
  return assetKey ? PUBLIC_BADGE_ASSET_SOURCES[assetKey] : undefined
}

export const FALLBACK_BADGES: SoftBadge[] = [
  { id: "deep-work", label: "Deep Work", icon: Target, shape: "shield", material: "gold" },
  { id: "slow-prod", label: "Slow Prod", icon: Coffee, shape: "medal", material: "sand" },
  { id: "notion", label: "Notion", icon: Box, shape: "hexagon", material: "slate" },
  { id: "journaling", label: "Journaling", icon: Book, shape: "gem", material: "rose" },
  { id: "systemes", label: "Systèmes", icon: Layers, shape: "hexagon", material: "sage" },
  { id: "mindful", label: "Mindful", icon: Heart, shape: "rosette", material: "rose" },
  { id: "minimal", label: "Minimal", icon: Feather, shape: "gem", material: "slate" },
  { id: "bourse", label: "Bourse", icon: Star, shape: "trophy", material: "gold" },
  { id: "figma", label: "Figma", icon: PenTool, shape: "shield", material: "rose" },
  { id: "equilibre", label: "Équilibre", icon: Activity, shape: "medal", material: "sage" },
  { id: "mentor", label: "Mentor", icon: Award, shape: "rosette", material: "gold" },
  { id: "fiabilite", label: "Fiabilité", icon: Shield, shape: "hexagon", material: "slate" },
]

export function badgeDtoToSoftBadge(badge: PublicProfileBadgeDto): SoftBadge {
  const visual = PUBLIC_BADGE_VISUALS[badge.id] ?? DEFAULT_PUBLIC_BADGE_VISUAL
  return {
    ...visual,
    id: badge.id,
    label: badge.label,
    assetKey: badge.assetKey,
    assetSrc: resolvePublicBadgeAssetSrc(badge.assetKey),
  }
}

export function SvgBadgeDefinitions() {
  return (
    <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="soft-rim-gold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#C5A866" /><stop offset="50%" stopColor="#EADDAC" /><stop offset="100%" stopColor="#9E8040" /></linearGradient>
        <radialGradient id="soft-face-gold" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#FEFCF4" /><stop offset="100%" stopColor="#E7CFA1" /></radialGradient>
        <linearGradient id="soft-rim-sand" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#Bfa193" /><stop offset="50%" stopColor="#E1d5cd" /><stop offset="100%" stopColor="#A88B80" /></linearGradient>
        <radialGradient id="soft-face-sand" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#Fdfbfa" /><stop offset="100%" stopColor="#Dac8c0" /></radialGradient>
        <linearGradient id="soft-rim-slate" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#9BA8B8" /><stop offset="50%" stopColor="#D2DCE6" /><stop offset="100%" stopColor="#7A8BA0" /></linearGradient>
        <radialGradient id="soft-face-slate" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#F6F8FA" /><stop offset="100%" stopColor="#BCC7D4" /></radialGradient>
        <linearGradient id="soft-rim-rose" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#D19EA4" /><stop offset="50%" stopColor="#F2D5D9" /><stop offset="100%" stopColor="#B87D85" /></linearGradient>
        <radialGradient id="soft-face-rose" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#FEF9FA" /><stop offset="100%" stopColor="#E3B8BD" /></radialGradient>
        <linearGradient id="soft-rim-sage" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#9AB09C" /><stop offset="50%" stopColor="#D3DFD4" /><stop offset="100%" stopColor="#7D9680" /></linearGradient>
        <radialGradient id="soft-face-sage" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#FAFCFA" /><stop offset="100%" stopColor="#BACFBC" /></radialGradient>
      </defs>
    </svg>
  )
}

function SoftBadgeShape({ badge }: { badge: SoftBadge }) {
  const rim = `url(#soft-rim-${badge.material})`
  const face = `url(#soft-face-${badge.material})`

  if (badge.shape === "trophy") {
    return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><path d="M30 90 L70 90 L65 80 L35 80 Z" fill={rim} /><rect x="42" y="60" width="16" height="20" fill={rim} /><path d="M15 15 C15 70 85 70 85 15 Z" fill={face} /><path d="M13 15 L87 15" stroke={rim} strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M20 25 C0 25 0 55 26 50" fill="none" stroke={rim} strokeWidth="4" strokeLinecap="round" /><path d="M80 25 C100 25 100 55 74 50" fill="none" stroke={rim} strokeWidth="4" strokeLinecap="round" /><path d="M25 15 C25 60 75 60 75 15 Z" fill="#ffffff" opacity="0.15" /></svg>
  }

  if (badge.shape === "medal") {
    return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><path d="M35 5 L65 5 L58 45 L50 35 L42 45 Z" fill="#eaddcd" /><path d="M42 5 L58 5 L53 38 L50 30 L47 38 Z" fill="#f8f4f0" /><circle cx="50" cy="65" r="30" fill={rim} /><circle cx="50" cy="65" r="23" fill={face} /><path d="M30 65 A 20 20 0 0 1 70 65" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.4" /></svg>
  }

  if (badge.shape === "shield") {
    return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><path d="M20 15 L80 15 L80 50 C80 80 50 95 50 95 C50 95 20 80 20 50 Z" fill={rim} /><path d="M27 22 L73 22 L73 49 C73 75 50 86 50 86 C50 86 27 75 27 49 Z" fill={face} /><path d="M20 15 L50 15 L50 95 C50 95 20 80 20 50 Z" fill="#ffffff" opacity="0.15" /></svg>
  }

  if (badge.shape === "gem") {
    return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><polygon points="30,20 70,20 90,45 50,90 10,45" fill={rim} /><polygon points="36,26 64,26 80,45 50,80 20,45" fill={face} /><polygon points="36,26 64,26 50,45" fill="#ffffff" opacity="0.4" /><polygon points="20,45 36,26 50,45" fill="#ffffff" opacity="0.2" /><polygon points="80,45 64,26 50,45" fill="#ffffff" opacity="0.1" /></svg>
  }

  if (badge.shape === "rosette") {
    return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><path d="M35 50 L25 90 L40 85 L50 95 L60 85 L75 90 L65 50 Z" fill={rim} /><path d="M42 55 L35 85 L45 81 L50 88 L55 81 L65 85 L58 55 Z" fill="#E8D5A5" opacity="0.4" /><circle cx="50" cy="40" r="30" fill={rim} /><circle cx="50" cy="40" r="23" fill={face} /><path d="M32 40 A 18 18 0 0 1 68 40" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.4" /></svg>
  }

  return <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm"><polygon points="50,10 88,32 88,68 50,90 12,68 12,32" fill={rim} /><polygon points="50,18 80,36 80,64 50,82 20,64 20,36" fill={face} /><polygon points="50,10 50,90 12,68 12,32" fill="#ffffff" opacity="0.15" /></svg>
}

function getBadgeIconOffset(shape: SoftBadge["shape"]): string | undefined {
  switch (shape) {
    case "medal":
      return "translateY(15%)"
    case "rosette":
      return "translateY(-10%)"
    case "trophy":
      return "translateY(-8%)"
    case "gem":
      return "translateY(2%)"
    case "shield":
      return "translateY(-5%)"
    default:
      return undefined
  }
}

function SoftBadgeItem({ badge }: { badge: SoftBadge }) {
  const Icon = badge.icon
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.05 }}
      className="soft-profile-badge-item group flex flex-col items-center justify-start py-2 px-1 rounded-2xl transition-colors cursor-default"
    >
      <div className="relative w-12 h-12 sm:w-14 sm:h-14 mb-2 flex items-center justify-center filter group-hover:drop-shadow-md transition-all duration-300">
        {badge.assetSrc ? (
          <img
            src={badge.assetSrc}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="soft-profile-badge-item__asset h-full w-full object-contain"
          />
        ) : (
          <>
            <div className="absolute inset-0">
              <SoftBadgeShape badge={badge} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: getBadgeIconOffset(badge.shape) }}>
              <Icon className="soft-profile-badge-item__icon w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] transition-colors" strokeWidth={1.5} />
            </div>
          </>
        )}
      </div>
      <span className="soft-profile-badge-item__label text-[9px] sm:text-[10px] uppercase tracking-wider font-bold text-center leading-tight transition-colors">
        {badge.label}
      </span>
    </motion.div>
  )
}

export function SoftProfileBadges({ badges }: { badges: SoftBadge[] }) {
  if (badges.length === 0) return null

  return (
    <div className="relative w-full max-w-[320px] grid grid-cols-3 gap-x-2 gap-y-4 mb-6 z-10 px-2 sm:px-0 mx-auto mt-2" aria-label="Badges publics">
      {badges.map(badge => <SoftBadgeItem key={badge.id} badge={badge} />)}
    </div>
  )
}
