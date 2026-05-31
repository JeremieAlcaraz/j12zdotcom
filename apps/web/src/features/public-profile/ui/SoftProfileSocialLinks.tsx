import { Github, Globe, Instagram, Linkedin, Mail } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import type { PublicProfileSocialLink } from "@jeremie/domain"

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

type SoftProfileSocialLinksProps = {
  links: PublicProfileSocialLink[]
  mode: "page" | "preview"
}

export default function SoftProfileSocialLinks({ links, mode }: SoftProfileSocialLinksProps) {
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
