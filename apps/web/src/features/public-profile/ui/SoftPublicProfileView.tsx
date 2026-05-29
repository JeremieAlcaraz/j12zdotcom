import {
  Activity,
  Award,
  Book,
  Box,
  CalendarDays,
  Coffee,
  Feather,
  Github,
  Globe,
  Heart,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  MonitorPlay,
  PenTool,
  Shield,
  Sparkles,
  Star,
  Target,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import type { PublicProfileBadgeDto, PublicProfileEventDto, PublicProfileSocialLink, PublicUserProfileDto } from "@jeremie/domain"

type SoftPublicProfileViewProps = {
  profile: PublicUserProfileDto
  mode?: "page" | "preview"
}

type SoftBadge = {
  id: string
  label: string
  icon: LucideIcon
  shape: "trophy" | "medal" | "shield" | "hexagon" | "gem" | "rosette"
  material: "gold" | "sand" | "slate" | "rose" | "sage"
}

const FALLBACK_BADGES: SoftBadge[] = [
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

const FALLBACK_EVENTS: PublicProfileEventDto[] = [
  { slug: "focus", title: "Atelier Focus Calme", date: "Mars 2026", format: "En ligne", topic: "Rituels de concentration", status: "upcoming", url: "/events/atelier-focus-calme" },
  { slug: "slow-work", title: "Slow Work Summit", date: "Avril 2026", format: "Live webinar", topic: "Productivité durable", status: "upcoming", url: "/events/slow-work-summit" },
  { slug: "journaling", title: "Journaling for Makers", date: "Mai 2026", format: "Masterclass", topic: "Clarté mentale", status: "upcoming", url: "/events/journaling-for-makers" },
  { slug: "balance", title: "Digital Balance Lab", date: "Juin 2026", format: "Workshop", topic: "Hygiène numérique", status: "upcoming", url: "/events/digital-balance-lab" },
]

const SOCIAL_ICONS: Partial<Record<PublicProfileSocialLink["type"], LucideIcon>> = {
  website: Globe,
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Globe,
  github: Github,
  x: Globe,
  other: Globe,
}

const FALLBACK_SOCIAL_ICONS = [Linkedin, Github, Globe, Mail] as const

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? "")
    .join("") || "U"
}

function badgeDtoToSoftBadge(badge: PublicProfileBadgeDto, index: number): SoftBadge {
  const fallback = FALLBACK_BADGES[index % FALLBACK_BADGES.length]
  return {
    ...fallback,
    id: badge.id,
    label: badge.label,
  }
}

function SvgBadgeDefinitions() {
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
      className="group flex flex-col items-center justify-start py-2 px-1 rounded-2xl hover:bg-[#fcfbf9] transition-colors cursor-default"
    >
      <div className="relative w-12 h-12 sm:w-14 sm:h-14 mb-2 flex items-center justify-center filter group-hover:drop-shadow-md transition-all duration-300">
        <div className="absolute inset-0">
          <SoftBadgeShape badge={badge} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: getBadgeIconOffset(badge.shape) }}>
          <Icon className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-stone-700/80 group-hover:text-stone-800 transition-colors" strokeWidth={1.5} />
        </div>
      </div>
      <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold text-[#b5aead] text-center leading-tight group-hover:text-[#4a634e] transition-colors">
        {badge.label}
      </span>
    </motion.div>
  )
}

function SoftSocialLinks({ links, mode }: { links: PublicProfileSocialLink[]; mode: "page" | "preview" }) {
  if (links.length === 0) {
    if (mode === "page") return <div className="mt-auto pb-4 pt-6 sm:pb-12" aria-hidden="true" />

    return (
      <div className="soft-profile-socials mt-auto flex gap-6 z-10 pb-4 pt-6 sm:pb-12" aria-label="Aucun lien public renseigné">
        {FALLBACK_SOCIAL_ICONS.map((Icon, index) => (
          <motion.span
            key={index}
            whileHover={{ y: -2 }}
            className="rounded-full border border-[#eeebe3] bg-white p-3 text-[#9b9287] shadow-sm transition-colors hover:text-[#4a634e]"
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" strokeWidth={1.5} />
          </motion.span>
        ))}
      </div>
    )
  }

  return (
    <nav className="soft-profile-socials mt-auto flex gap-6 z-10 pb-4 pt-6 sm:pb-12" aria-label="Liens publics">
      {links.map(link => {
        const Icon = SOCIAL_ICONS[link.type] ?? Globe
        return (
          <motion.a
            key={`${link.type}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="me noopener noreferrer"
            title={link.label}
            whileHover={{ y: -2 }}
            className="rounded-full border border-[#eeebe3] bg-white p-3 text-[#9b9287] shadow-sm transition-colors hover:text-[#4a634e]"
          >
            <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">{link.label}</span>
          </motion.a>
        )
      })}
    </nav>
  )
}

function SoftEmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-[1.75rem] border border-[#eeebe3] bg-white/70 p-5 text-sm text-[#6b6b6b] shadow-sm">
      <p className="font-serif text-lg font-medium text-[#2d3a31]">{title}</p>
      <p className="mt-2 leading-relaxed">{description}</p>
    </div>
  )
}

function SoftEventCard({ event, index }: { event: PublicProfileEventDto; index: number }) {
  return (
    <motion.a
      href={event.url}
      whileHover={{ scale: 1.01 }}
      className="soft-profile-event-card"
    >
      <div className="soft-profile-event-card__bar" aria-hidden="true" />
      <div className="soft-profile-event-card__main">
        <div className="soft-profile-event-card__index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
        <div>
          <h3>{event.title}</h3>
          <div className="soft-profile-event-card__meta">
            {event.date && <span><CalendarDays aria-hidden="true" />{event.date}</span>}
            {event.date && (event.format || event.location) && <i aria-hidden="true" />}
            {(event.format || event.location) && <span><MonitorPlay aria-hidden="true" />{event.format || event.location}</span>}
          </div>
        </div>
      </div>
      <div className="soft-profile-event-card__topic">
        <span>{event.status === "past" ? "Replay" : "Sujet"}</span>
        <strong>{event.topic || (event.status === "past" ? "Déjà suivi" : "À venir")}</strong>
      </div>
    </motion.a>
  )
}

export default function SoftPublicProfileView({ profile, mode = "page" }: SoftPublicProfileViewProps) {
  const initials = getInitials(profile.displayName)
  const badges = profile.badges?.length
    ? profile.badges.slice(0, 12).map(badgeDtoToSoftBadge)
    : mode === "preview" ? FALLBACK_BADGES : []
  const events = profile.events?.length ? profile.events : mode === "preview" ? FALLBACK_EVENTS : []
  const headline = profile.headline || "Designer d'expériences calmes pour mieux travailler sans s'épuiser."
  const bio = profile.bio || "J'explore les rituels, outils et espaces numériques qui aident à avancer avec clarté, attention et douceur."
  const sidebarStyle = mode === "preview"
    ? { position: "relative", height: "auto", minHeight: "42rem", overflow: "visible" } as const
    : { position: "relative", height: "auto", minHeight: "calc(100vh - 5rem)", overflow: "visible" } as const

  return (
    <article className={`soft-public-profile${mode === "preview" ? " soft-public-profile--preview" : ""}`} aria-labelledby="public-profile-title">
      <SvgBadgeDefinitions />

      <aside
        className="soft-profile-sidebar"
        aria-label="Identité publique"
        style={sidebarStyle}
      >
        <div className="soft-profile-sidebar__glow soft-profile-sidebar__glow--sage" aria-hidden="true" />
        <div className="soft-profile-sidebar__glow soft-profile-sidebar__glow--rose" aria-hidden="true" />

        <div className="soft-profile-avatar" aria-hidden={profile.avatarUrl ? undefined : true}>
          <div className="soft-profile-avatar__halo" aria-hidden="true" />
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" loading="eager" decoding="async" />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <h1 id="public-profile-title" className="soft-profile-name">{profile.displayName}</h1>
        <p className="soft-profile-headline">{headline}</p>
        <p className="soft-profile-bio">{bio}</p>

        {badges.length > 0 ? (
          <div className="relative w-full max-w-[320px] grid grid-cols-3 gap-x-2 gap-y-4 mb-6 z-10 px-2 sm:px-0 mx-auto mt-2" aria-label="Badges publics">
            {badges.map(badge => <SoftBadgeItem key={badge.id} badge={badge} />)}
          </div>
        ) : (
          <div className="relative z-10 mb-6 mt-2 w-full max-w-[320px] rounded-[1.5rem] border border-[#eeebe3] bg-white/60 px-4 py-5 text-sm text-[#6b6b6b]">
            <p className="font-serif text-base font-medium text-[#2d3a31]">Badges à venir</p>
            <p className="mt-1 text-xs leading-relaxed">Les badges publics apparaîtront ici quand ils seront activés.</p>
          </div>
        )}

        <SoftSocialLinks links={profile.socialLinks} mode={mode} />
      </aside>

      <main className="soft-profile-content">
        <div className="soft-profile-content__inner">
          <section className="soft-profile-events" aria-labelledby="soft-profile-events-title">
            <div className="soft-profile-section-heading">
              <div className="soft-profile-section-heading__title">
                <Sparkles aria-hidden="true" />
                <h2 id="soft-profile-events-title">Événements suivis</h2>
              </div>
              <span>Agenda 2026</span>
            </div>

            <div className="soft-profile-event-list">
              {events.length > 0 ? events.map((event, index) => (
                <SoftEventCard event={event} index={index} key={event.slug} />
              )) : (
                <SoftEmptyState
                  title="Aucun événement public pour le moment"
                  description="Les événements auxquels ce membre choisit de participer publiquement apparaîtront ici."
                />
              )}
            </div>
          </section>

          <footer className="soft-profile-footer">
            <span>Inspiré par la lenteur créative</span>
            <span>/u/{profile.profileName}</span>
          </footer>
        </div>
      </main>
    </article>
  )
}
