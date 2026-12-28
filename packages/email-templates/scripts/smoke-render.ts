import { TransactionalEmailTemplateRenderer } from "../src/index"
import { codexPostEventApprovedFixture } from "./fixtures/codex-post-event-approved"

const runtimeProcess = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process
runtimeProcess.env.EMAIL_FROM ??= "no-reply@mail.jeremiealcaraz.com"

const renderer = new TransactionalEmailTemplateRenderer()

function openingAnchorForText(html: string, text: string): string {
  const textIndex = html.indexOf(text)
  if (textIndex < 0) throw new Error(`missing link text: ${text}`)
  const anchorStart = html.lastIndexOf("<a ", textIndex)
  const anchorEnd = html.indexOf(">", anchorStart)
  if (anchorStart < 0 || anchorEnd < 0) throw new Error(`missing opening anchor for: ${text}`)
  return html.slice(anchorStart, anchorEnd + 1)
}

const eventData = {
  userName: "Jérémie",
  eventSlug: "demo-event",
  eventTitle: "Démo event",
  eventUrl: "https://jeremiealcaraz.com/events/demo-event",
  testimonialUrl: "https://jeremiealcaraz.com/testimonial?offerSlug=demo-event",
  eventStartAt: "2026-05-14T10:00:00+02:00",
  eventEndAt: "2026-05-14T11:00:00+02:00",
  eventLocation: "En ligne",
  eventMeetingUrl: "https://meet.google.com/demo",
  telegramEventsChannelUrl: "https://t.me/jeremie_events",
  reservationNumber: "demo-event",
}

const cases = [
  { template: "event_confirmation", data: eventData, expectAttachment: true },
  { template: "event_reminder_d1", data: eventData, expectAttachment: true },
  { template: "event_reminder_h1", data: eventData, expectAttachment: true },
  { template: "event_post_event_h1", data: eventData, expectAttachment: false },
  {
    template: "event_editorial",
    data: {
      editorialId: "initiation-codex-bases-juillet-2026-post-event",
      firstName: "Jérémie",
    },
    expectAttachment: false,
  },
  {
    template: "editorial_campaign",
    data: {
      campaignId: "tickets-roses-renouvellement-aout-2026",
      firstName: "Jérémie",
    },
    expectAttachment: false,
  },
  { template: "event_meeting_fallback", data: eventData, expectAttachment: false },
  {
    template: "order_confirmation",
    data: {
      productName: "Produit démo",
      amountTotal: 4900,
      currency: "eur",
      stripeSessionId: "cs_test_1234567890",
      downloadUrl: "https://jeremiealcaraz.com/download/demo",
    },
    expectAttachment: true,
  },
  {
    template: "delete_account",
    data: { confirmUrl: "https://jeremiealcaraz.com/auth/delete-account?token=demo" },
    expectAttachment: true,
  },
  {
    template: "reset_password",
    data: {
      userName: "Jérémie",
      resetUrl: "https://jeremiealcaraz.com/reset-password/token",
    },
    expectAttachment: false,
  },
] as const

for (const testCase of cases) {
  const rendered = await renderer.render({
    to: "test@example.test",
    template: testCase.template,
    data: testCase.data,
  })

  if (!rendered.subject) throw new Error(`${testCase.template}: missing subject`)
  if (!rendered.text) throw new Error(`${testCase.template}: missing text`)
  if (!rendered.html) throw new Error(`${testCase.template}: missing html`)
  const attachmentCount = rendered.attachments?.length ?? 0
  if (testCase.expectAttachment && attachmentCount < 1) throw new Error(`${testCase.template}: expected attachment`)

  if (testCase.template === "event_post_event_h1") {
    if (!rendered.subject.includes("ta présence")) throw new Error("event_post_event_h1: subject should use tutoiement softly")
    if (!rendered.text.includes("J’espère que l’atelier t’a plu")) throw new Error("event_post_event_h1: missing warm follow-up copy")
    if (!rendered.text.includes("30 Love Coins")) throw new Error("event_post_event_h1: missing Love Coins reward explanation")
    if (!rendered.html.includes("/covers/blog/love-coins.jpg")) throw new Error("event_post_event_h1: missing Love Coin visual")
    if (!rendered.html.includes("/blog/love-coins")) throw new Error("event_post_event_h1: missing Love Coins learn-more link")
    if (!rendered.html.includes("/events")) throw new Error("event_post_event_h1: missing upcoming events CTA")
  }

  if (testCase.template === "event_editorial") {
    if (!rendered.html.includes("Chalut Jérémie")) throw new Error("event_editorial: missing personalized greeting")
    for (const fragment of codexPostEventApprovedFixture.htmlFragments) {
      if (!rendered.html.includes(fragment)) throw new Error(`event_editorial: approved HTML fragment missing: ${fragment}`)
    }
    for (const fragment of codexPostEventApprovedFixture.forbiddenHtmlFragments) {
      if (rendered.html.includes(fragment)) throw new Error(`event_editorial: forbidden mobile-overflow style present: ${fragment}`)
    }
    if (rendered.html.includes("\\n") || rendered.text.includes("\\n")) throw new Error("event_editorial: contains literal newline escapes")

    const primaryCta = openingAnchorForText(rendered.html, "Partager mon témoignage")
    for (const style of ["background-color:#5c3570", "color:#ffffff", "display:inline-block", "padding:13px 20px"]) {
      if (!primaryCta.includes(style)) throw new Error(`event_editorial: primary CTA is missing style: ${style}`)
    }
    if (!rendered.html.includes("Partager mon témoignage<!-- --> 💜")) throw new Error("event_editorial: primary CTA should use the heart label")
    if (!rendered.text.includes("Partager mon témoignage 💜")) throw new Error("event_editorial: text CTA should use the heart label")
    const resourceButton = openingAnchorForText(rendered.html, "Ouvrir les slides")
    if (!resourceButton.includes("display:inline-block")) throw new Error("event_editorial: resource button should remain visually subordinate")
    if (resourceButton.includes("display:block")) throw new Error("event_editorial: resource button should not inherit primary CTA styling")

    const htmlOrder = codexPostEventApprovedFixture.htmlOrder
    if (htmlOrder.some((value, index) => index > 0 && rendered.html!.indexOf(value) <= rendered.html!.indexOf(htmlOrder[index - 1]!))) throw new Error("event_editorial: approved HTML block order changed")
    const order = codexPostEventApprovedFixture.textOrder
    if (order.some((value, index) => index > 0 && rendered.text.indexOf(value) <= rendered.text.indexOf(order[index - 1]!))) throw new Error("event_editorial: approved block order changed")
  }

  if (testCase.template === "editorial_campaign") {
    if (!rendered.text.includes("Chalut Jérémie")) throw new Error("editorial_campaign: missing personalized greeting")
    if (!rendered.text.includes("2 tickets roses chaque mois")) throw new Error("editorial_campaign: missing approved campaign promise")
    if (!rendered.html.includes("car vous avez un compte sur jeremiealcaraz.com")) throw new Error("editorial_campaign: missing account footer")
    if (rendered.html.includes("inscrit·e à un événement")) throw new Error("editorial_campaign: event footer leaked into audience campaign")
  }

  if (testCase.template === "event_confirmation") {
    if (!rendered.html.includes("Chalut Jérémie")) throw new Error("event_confirmation: greeting must start with Chalut")
    if (!rendered.html.includes(">Google<")) throw new Error("event_confirmation: missing Google action")
    if (!rendered.html.includes(">Apple<")) throw new Error("event_confirmation: missing Apple action")
    if (!rendered.html.includes(">Outlook<")) throw new Error("event_confirmation: missing Outlook action")
    if (!rendered.html.includes("https://jeremiealcaraz.com/events/demo-event.ics")) throw new Error("event_confirmation: Apple action should link to the event ICS URL")
    if (rendered.html.includes("Fichier .ics joint")) throw new Error("event_confirmation: technical .ics note should not be rendered")
    if (rendered.html.includes(">Google Calendar<")) throw new Error("event_confirmation: Google label should be short")
    if (rendered.html.includes(">Apple Calendar<")) throw new Error("event_confirmation: Apple label should be short")

    const jsonLdMatch = rendered.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    if (!jsonLdMatch) throw new Error("event_confirmation: missing JSON-LD EventReservation")
    const jsonLd = JSON.parse(jsonLdMatch[1])
    if (jsonLd["@type"] !== "EventReservation") throw new Error("event_confirmation: JSON-LD type should be EventReservation")
    if (jsonLd["@context"] !== "https://schema.org") throw new Error("event_confirmation: JSON-LD context should use https://schema.org")
    if (jsonLd.reservationStatus !== "https://schema.org/ReservationConfirmed") throw new Error("event_confirmation: JSON-LD reservation status should be confirmed")
    if (!jsonLd.underName?.email) throw new Error("event_confirmation: JSON-LD should include attendee email")
    if (jsonLd.reservationFor?.organizer?.name !== "Jérémie Alcaraz") throw new Error("event_confirmation: JSON-LD should include branded organizer name")
    if (jsonLd.reservationFor?.organizer?.email !== "no-reply@mail.jeremiealcaraz.com") throw new Error("event_confirmation: JSON-LD should include branded organizer email")
    if (!String(jsonLd.reservationFor?.startDate ?? "").includes("+02:00")) throw new Error("event_confirmation: JSON-LD startDate should preserve Europe/Paris offset")
    if (!rendered.html.includes("Rejoins le canal Telegram")) throw new Error("event_confirmation: missing Telegram title")
    if (!rendered.html.includes("https://t.me/jeremie_events")) throw new Error("event_confirmation: missing canonical Telegram URL")
    if (!rendered.text.includes("Rejoindre le canal Telegram")) throw new Error("event_confirmation: missing Telegram CTA in text")
    if ((rendered.html.match(/Rejoins le canal Telegram/g) ?? []).length !== 1) throw new Error("event_confirmation: Telegram block should appear exactly once")
    const calendarIndex = rendered.html.indexOf("Ajouter au calendrier")
    const telegramIndex = rendered.html.indexOf("Rejoins le canal Telegram")
    const signatureIndex = rendered.html.indexOf("À très vite,")
    if (!(calendarIndex < telegramIndex && telegramIndex < signatureIndex)) throw new Error("event_confirmation: Telegram CTA hierarchy changed")

    const icsContent = rendered.attachments?.find(attachment => attachment.filename === "demo-event.ics")?.content
    if (!icsContent?.includes("ORGANIZER;CN=Jérémie Alcaraz:mailto:no-reply@mail.jeremiealcaraz.com")) throw new Error("event_confirmation: ICS should include branded organizer")
  }

  if (testCase.template === "event_reminder_d1" || testCase.template === "event_reminder_h1" || testCase.template === "event_post_event_h1") {
    if (rendered.html.includes("Rejoins le canal Telegram")) throw new Error(`${testCase.template}: Telegram CTA must stay isolated to confirmation`)
  }

  console.log(`${testCase.template}: ok (${attachmentCount} attachment(s))`)
}

const confirmationWithoutTelegram = await renderer.render({
  to: "test@example.test",
  template: "event_confirmation",
  data: { ...eventData, telegramEventsChannelUrl: null },
})
if (!confirmationWithoutTelegram.html) throw new Error("event_confirmation: fallback missing HTML")
if (confirmationWithoutTelegram.html.includes("Rejoins le canal Telegram")) throw new Error("event_confirmation: Telegram block must hide without configuration")
if (!confirmationWithoutTelegram.html.includes(">Google<")) throw new Error("event_confirmation: fallback must preserve calendar actions")
console.log("event_confirmation without Telegram: ok")
