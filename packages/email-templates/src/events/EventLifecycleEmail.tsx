import { Button, Img, Section, Text } from "@react-email/components"
import * as React from "react"
import { EventEmailLayout } from "../layout/EventEmailLayout"
import type { EventLifecycleTemplate } from "../types"
import type { EventRenderContext } from "./event-rendering"

export type EventLifecycleDefinition = {
  template: EventLifecycleTemplate
  subject: (eventTitle: string) => string
  preview: (eventTitle: string) => string
  introText: (eventTitle: string) => string
  introNode: (eventTitle: string) => React.ReactNode
  closing: string
  includeTestimonialCta: boolean
  includeEventDetails: boolean
  includeCalendarActions: boolean
  includeTelegramCta: boolean
}

export const lifecycleDefinitions: Record<EventLifecycleTemplate, EventLifecycleDefinition> = {
  event_confirmation: {
    template: "event_confirmation",
    subject: eventTitle => `Confirmation d'inscription — ${eventTitle}`,
    preview: eventTitle => `Votre inscription à ${eventTitle} est confirmée`,
    introText: eventTitle => `Votre inscription à l'événement "${eventTitle}" est bien confirmée ✅`,
    introNode: eventTitle => <>Votre inscription à l'événement <strong>{eventTitle}</strong> est bien confirmée ✅</>,
    closing: "À très vite,",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
    includeTelegramCta: true,
  },
  event_reminder_d1: {
    template: "event_reminder_d1",
    subject: eventTitle => `Rappel J-1 — ${eventTitle}`,
    preview: eventTitle => `Rappel J-1 — ${eventTitle}`,
    introText: eventTitle => `Petit rappel : l'événement "${eventTitle}" a lieu demain 📌`,
    introNode: eventTitle => <>Petit rappel : l'événement <strong>{eventTitle}</strong> a lieu demain 📌</>,
    closing: "On se retrouve demain !",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
    includeTelegramCta: false,
  },
  event_reminder_h1: {
    template: "event_reminder_h1",
    subject: eventTitle => `Rappel H-1 — ${eventTitle}`,
    preview: eventTitle => `Rappel H-1 — ${eventTitle}`,
    introText: eventTitle => `Rappel : l'événement "${eventTitle}" commence dans 1 heure ⏰`,
    introNode: eventTitle => <>Rappel : l'événement <strong>{eventTitle}</strong> commence dans 1 heure ⏰</>,
    closing: "À tout de suite !",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
    includeTelegramCta: false,
  },
  event_post_event_h1: {
    template: "event_post_event_h1",
    subject: eventTitle => `Merci pour ta présence 💜 — ${eventTitle}`,
    preview: eventTitle => `Merci d’être venu·e à ${eventTitle} — partage ton retour et gagne 30 Love Coins`,
    introText: eventTitle => `Merci d'être venu·e à "${eventTitle}" 🙏`,
    introNode: eventTitle => <>Merci d’être venu·e à <strong>{eventTitle}</strong> 🙏</>,
    closing: "À très vite pour le prochain atelier !",
    includeTestimonialCta: true,
    includeEventDetails: false,
    includeCalendarActions: false,
    includeTelegramCta: false,
  },
}

export function EventLifecycleEmail({ definition, context }: { definition: EventLifecycleDefinition; context: EventRenderContext }) {
  return (
    <EventEmailLayout preview={definition.preview(context.eventTitle)} jsonLd={context.jsonLd}>
      <Text style={styles.body}>{definition.template === "event_confirmation" ? (context.userName ? `Chalut ${context.userName},` : "Chalut,") : context.greeting}</Text>
      <Text style={styles.body}>{definition.introNode(context.eventTitle)}</Text>

      {definition.includeEventDetails ? (
        <Section style={styles.detailsCard}>
          <Text style={context.eventDate ? styles.detail : styles.mutedDetail}>📆 Date : {context.eventDate ?? "à confirmer"}</Text>
          {context.eventLocation ? <Text style={styles.detail}>📍 Lieu : {context.eventLocation}</Text> : null}
          {context.eventMeetingUrl ? <Text style={styles.detail}>📹 Visio : <a href={context.eventMeetingUrl} style={styles.link}>Rejoindre Google Meet</a></Text> : null}
          {context.eventUrl ? <Text style={styles.detail}>🔗 Lien : <a href={context.eventUrl} style={styles.link}>{context.eventUrl}</a></Text> : null}
        </Section>
      ) : null}

      {definition.includeCalendarActions ? <CalendarActions gcalUrl={context.gcalUrl} appleCalendarUrl={context.appleCalendarUrl} outlookUrl={context.outlookUrl} hasIcs={Boolean(context.icsContent)} /> : null}

      {definition.includeTelegramCta && context.telegramEventsChannelUrl ? (
        <TelegramEventsEmailCta channelUrl={context.telegramEventsChannelUrl} />
      ) : null}

      {definition.template === "event_post_event_h1" ? <PostEventFollowUp context={context} /> : null}

      {definition.includeTestimonialCta && definition.template !== "event_post_event_h1" && context.testimonialUrl ? (
        <Section style={styles.ctaSection}>
          <Button href={context.testimonialUrl} style={styles.secondaryButton}>Partager mon témoignage (+30 💜) →</Button>
        </Section>
      ) : null}

      <Text style={styles.signature}>{definition.closing}<br /><strong>Jérémie</strong></Text>
    </EventEmailLayout>
  )
}

function TelegramEventsEmailCta({ channelUrl }: { channelUrl: string }) {
  return (
    <Section style={styles.telegramCard}>
      <Text style={styles.telegramEyebrow}>📣 EVENTS & RESSOURCES</Text>
      <Text style={styles.telegramTitle}>Rejoins le canal Telegram</Text>
      <Text style={styles.telegramText}>
        J’y partagerai les rappels, liens utiles, ressources et prochaines dates autour de mes événements.
      </Text>
      <Button href={channelUrl} style={styles.telegramButton}>Rejoindre le canal Telegram</Button>
    </Section>
  )
}

function PostEventFollowUp({ context }: { context: EventRenderContext }) {
  return (
    <>
      <Text style={styles.body}>
        J’espère que l’atelier t’a plu et qu’il t’a donné quelques appuis concrets pour avancer plus simplement.
      </Text>
      <Text style={styles.body}>
        Si tu as une minute, ton retour m’aide beaucoup à améliorer les prochains ateliers — et il peut aussi aider d’autres personnes à savoir si ce format est fait pour elles.
      </Text>

      <Section style={styles.rewardCard}>
        {context.loveCoinImageUrl ? <Img src={context.loveCoinImageUrl} alt="Love Coins" width="72" height="72" style={styles.loveCoinImage} /> : null}
        <Text style={styles.rewardTitle}>Ton témoignage te rapporte 30 Love Coins</Text>
        <Text style={styles.rewardText}>
          Les Love Coins sont des petits crédits de gratitude que tu peux accumuler sur le site, notamment pour acheter des tickets et d’autres produits !
        </Text>
        {context.loveCoinsUrl ? <Text style={styles.rewardLink}><a href={context.loveCoinsUrl} style={styles.link}>En savoir plus sur les Love Coins</a></Text> : null}
      </Section>

      {context.testimonialUrl ? (
        <Section style={styles.ctaSection}>
          <Button href={context.testimonialUrl} style={styles.primaryButton}>Partager mon témoignage et gagner 30 Love Coins →</Button>
        </Section>
      ) : null}
      {context.eventsUrl ? (
        <Section style={styles.secondaryCtaSection}>
          <Button href={context.eventsUrl} style={styles.secondaryButton}>Découvrir les prochains events</Button>
        </Section>
      ) : null}
    </>
  )
}

function CalendarActions({
  gcalUrl,
  appleCalendarUrl,
  outlookUrl,
  hasIcs,
}: {
  gcalUrl: string | null
  appleCalendarUrl: string | null
  outlookUrl: string | null
  hasIcs: boolean
}) {
  if (!gcalUrl && !appleCalendarUrl && !outlookUrl && !hasIcs) return <Text style={styles.muted}>📅 Les détails de date et lieu seront bientôt disponibles.</Text>

  return (
    <Section style={styles.calendarCard}>
      <Text style={styles.calendarTitle}>📅 Ajouter au calendrier</Text>
      {gcalUrl ? <Button href={gcalUrl} style={styles.calendarButton}>Google</Button> : null}
      {appleCalendarUrl ? <Button href={appleCalendarUrl} style={styles.calendarButton}>Apple</Button> : null}
      {outlookUrl ? <Button href={outlookUrl} style={styles.calendarButton}>Outlook</Button> : null}
      {hasIcs ? <Text style={styles.appleCalendarHint}>L’invitation est aussi jointe au mail.</Text> : null}
    </Section>
  )
}

const styles = {
  body: { color: "#111827", fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" },
  detailsCard: { margin: "20px 0", padding: "16px", backgroundColor: "#fafafa", borderLeft: "3px solid #4f3fd4", borderRadius: "6px" },
  detail: { color: "#111827", fontSize: "14px", lineHeight: "1.5", margin: "4px 0" },
  mutedDetail: { color: "#888888", fontSize: "14px", lineHeight: "1.5", margin: "4px 0" },
  link: { color: "#4f3fd4", fontWeight: "600", textDecoration: "none" },
  calendarCard: { margin: "24px 0", padding: "16px", backgroundColor: "#f7f5ff", borderRadius: "10px" },
  calendarTitle: { margin: "0 0 12px", fontWeight: "600", color: "#4f3fd4", fontSize: "14px" },
  calendarButton: { display: "inline-block", width: "120px", padding: "8px 0", backgroundColor: "#ffffff", border: "1.5px solid #4f3fd4", borderRadius: "6px", color: "#4f3fd4", textAlign: "center" as const, textDecoration: "none", fontSize: "13px", fontWeight: "600", margin: "0 8px 8px 0" },
  appleCalendarHint: { color: "#555555", fontSize: "12px", margin: "4px 0 0" },
  telegramCard: { margin: "24px 0", padding: "18px", backgroundColor: "#fff7fa", border: "1px solid #f6d7e3", borderRadius: "12px" },
  telegramEyebrow: { color: "#b4235d", fontSize: "11px", fontWeight: "700", letterSpacing: "0.12em", margin: "0 0 8px" },
  telegramTitle: { color: "#111827", fontSize: "17px", lineHeight: "1.4", fontWeight: "700", margin: "0 0 8px" },
  telegramText: { color: "#4b5563", fontSize: "14px", lineHeight: "1.55", margin: "0 0 14px" },
  telegramButton: { display: "inline-block", padding: "10px 18px", backgroundColor: "#ffffff", color: "#b4235d", border: "1.5px solid #d44b7f", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "14px" },
  ctaSection: { margin: "24px 0 12px" },
  secondaryCtaSection: { margin: "0 0 24px" },
  primaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#4f3fd4", color: "#ffffff", border: "1.5px solid #4f3fd4", borderRadius: "8px", textDecoration: "none", fontWeight: "700", fontSize: "15px", margin: "0 8px 12px 0" },
  secondaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#ffffff", color: "#4f3fd4", border: "1.5px solid #4f3fd4", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px", margin: "0 8px 12px 0" },
  rewardCard: { margin: "22px 0", padding: "18px", backgroundColor: "#fdf2f8", border: "1px solid #fce7f3", borderRadius: "12px" },
  loveCoinImage: { display: "block", margin: "0 0 10px", borderRadius: "16px", objectFit: "cover" as const },
  rewardTitle: { color: "#7e22ce", fontSize: "16px", lineHeight: "1.45", fontWeight: "700", margin: "0 0 8px" },
  rewardText: { color: "#374151", fontSize: "14px", lineHeight: "1.55", margin: "0 0 8px" },
  rewardLink: { color: "#4f3fd4", fontSize: "13px", lineHeight: "1.5", margin: "0" },
  muted: { color: "#888888", fontSize: "13px", margin: "16px 0" },
  signature: { color: "#111827", fontSize: "15px", lineHeight: "1.6", margin: "24px 0 0" },
}
