import { TransactionalEmailTemplateRenderer } from "../src/index"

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

  console.log(`${testCase.template}: ok (${attachmentCount} attachment(s))`)
}
