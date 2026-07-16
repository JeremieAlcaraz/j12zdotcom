import { TransactionalEmailTemplateRenderer } from "../src/index"

process.env.EMAIL_FROM ??= "no-reply@mail.jeremiealcaraz.com"

const renderer = new TransactionalEmailTemplateRenderer()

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
  { template: "event_meeting_fallback", data: eventData, expectAttachment: false },
  {
    template: "order_confirmation",
    data: {
      customerEmail: "client@example.test",
      productName: "Produit démo",
      amountTotal: 4900,
      currency: "eur",
      stripeSessionId: "cs_test_1234567890",
      downloadUrl: "https://jeremiealcaraz.com/download/demo",
      testimonialUrl: "https://jeremiealcaraz.com/testimonial?offerSlug=demo",
    },
    expectAttachment: false,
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
    if (!rendered.html.includes("11sBLVxNs7v6WA")) throw new Error("event_editorial: missing welcome GIF")
    if (!rendered.html.includes("Chalut Jérémie")) throw new Error("event_editorial: missing personalized greeting")
    if (!rendered.html.includes("fV8iuSEwLQ6005diSh")) throw new Error("event_editorial: missing replay apology GIF")
    if (!rendered.html.includes("Ann, je sais")) throw new Error("event_editorial: missing Ann apology")
    if (!rendered.html.includes("Productivité douce : planifier")) throw new Error("event_editorial: missing event card")
  }

  if (testCase.template === "event_confirmation") {
    if (!rendered.html.includes(">Google<")) throw new Error("event_confirmation: missing Google action")
    if (!rendered.html.includes(">Apple<")) throw new Error("event_confirmation: missing Apple action")
    if (!rendered.html.includes(">Outlook<")) throw new Error("event_confirmation: missing Outlook action")
    if (!rendered.html.includes("https://jeremiealcaraz.com/events/demo-event.ics")) throw new Error("event_confirmation: Apple action should link to the event ICS URL")
    if (rendered.html.includes("Fichier .ics joint")) throw new Error("event_confirmation: technical .ics note should not be rendered")
    if (rendered.html.includes(">Google Calendar<")) throw new Error("event_confirmation: Google label should be short")
    if (rendered.html.includes(">Apple Calendar<")) throw new Error("event_confirmation: Apple label should be short")

    const jsonLdMatch = rendered.html.match(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/)
    if (!jsonLdMatch) throw new Error("event_confirmation: missing JSON-LD EventReservation")
    const jsonLd = JSON.parse(jsonLdMatch[1])
    if (jsonLd["@type"] !== "EventReservation") throw new Error("event_confirmation: JSON-LD type should be EventReservation")
    if (jsonLd["@context"] !== "https://schema.org") throw new Error("event_confirmation: JSON-LD context should use https://schema.org")
    if (jsonLd.reservationStatus !== "https://schema.org/ReservationConfirmed") throw new Error("event_confirmation: JSON-LD reservation status should be confirmed")
    if (!jsonLd.underName?.email) throw new Error("event_confirmation: JSON-LD should include attendee email")
    if (jsonLd.reservationFor?.organizer?.name !== "Jérémie Alcaraz") throw new Error("event_confirmation: JSON-LD should include branded organizer name")
    if (jsonLd.reservationFor?.organizer?.email !== "no-reply@mail.jeremiealcaraz.com") throw new Error("event_confirmation: JSON-LD should include branded organizer email")
    if (!String(jsonLd.reservationFor?.startDate ?? "").includes("+02:00")) throw new Error("event_confirmation: JSON-LD startDate should preserve Europe/Paris offset")

    const icsContent = rendered.attachments?.find(attachment => attachment.filename === "demo-event.ics")?.content
    if (!icsContent?.includes("ORGANIZER;CN=Jérémie Alcaraz:mailto:no-reply@mail.jeremiealcaraz.com")) throw new Error("event_confirmation: ICS should include branded organizer")
  }

  console.log(`${testCase.template}: ok (${attachmentCount} attachment(s))`)
}
