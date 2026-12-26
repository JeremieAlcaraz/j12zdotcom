import { readFile } from "node:fs/promises"
import { Body, Head, Html, Preview } from "@react-email/components"
import * as React from "react"
import { renderReactEmail } from "../render"
import type { OrderConfirmationEmailData, RenderedTransactionalEmail } from "../types"

const SUBJECT = "Ton Ticket Violet est à toi"
const PREVIEW = "Il est déjà dans ton espace, et il n’expire pas."
const TITLE = "Merci ! Ton Ticket Violet est à toi"
const REPLY_TO = "you@example.com"
const IMAGE_CID = "image-ticket-violet"
const IMAGE_FILE = new URL("../../assets/mail-ticket-violet.png", import.meta.url)

const STEPS = [
  { title: "Choisis ton atelier", text: "Prends la date et le sujet qui te font envie.", color: "#f8e9ee" },
  { title: "Confirme ta place", text: "Ton ticket part seulement à ce moment-là.", color: "#c9e1e9" },
  { title: "Regarde tes mails", text: "Tu y trouves le lien et une invitation pour ton agenda.", color: "#fbe7a9" },
]

function orderRows({ amountTotal, currency = "eur", paidAt, stripeSessionId }: OrderConfirmationEmailData): Array<[string, string]> {
  const rows: Array<[string, string]> = []
  if (amountTotal !== undefined) {
    const amount = new Intl.NumberFormat("fr-FR", { style: "currency", currency: currency.toUpperCase() })
    rows.push(["Ticket Violet", amount.format(amountTotal / 100)])
  }
  if (paidAt) {
    rows.push(["Payé le", new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(paidAt))])
  }
  if (stripeSessionId) rows.push(["Référence", `#${stripeSessionId.slice(-12)}`])
  return rows
}

function siteLinks(siteUrl = "https://jeremiealcaraz.com") {
  const origin = siteUrl.replace(/\/+$/, "")
  return {
    events: `${origin}/events`,
    tickets: `${origin}/auth/settings`,
    contact: `${origin}/contact`,
    legal: `${origin}/mentions-legales`,
  }
}

function Table({ children, style, width = "100%" }: { children: React.ReactNode; style?: React.CSSProperties; width?: string }) {
  return (
    <table role="presentation" width={width} cellPadding={0} cellSpacing={0} border={0} style={style}>
      <tbody>{children}</tbody>
    </table>
  )
}

function TicketVioletEmail({ data, withImage }: { data: OrderConfirmationEmailData; withImage: boolean }) {
  const links = siteLinks(data.siteUrl)
  const rows = orderRows(data)

  return (
    <Html lang="fr">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <style>{"@media (max-width: 480px) { .page { padding: 12px !important } .pad { padding-left: 24px !important; padding-right: 24px !important } }"}</style>
      </Head>
      <Preview>{PREVIEW}</Preview>
      <Body style={styles.body}>
        <Table>
          <tr>
            <td className="page" align="center" style={styles.page}>
              <Table style={styles.mail}>
                <tr>
                  <td align="center" style={withImage ? styles.top : { ...styles.top, padding: "40px 24px" }}>
                    <h1 style={styles.title}>
                      {withImage ? <img src={`cid:${IMAGE_CID}`} width="600" alt={TITLE} style={styles.image} /> : TITLE}
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td className="pad" align="center" style={{ ...styles.pad, paddingTop: "36px" }}>
                    <p style={styles.lead}>
                      {PREVIEW}
                      <br />
                      Choisis ton atelier quand tu veux.
                    </p>
                    <Table width="auto" style={{ margin: "28px auto 0" }}>
                      <tr>
                        <td style={styles.buttonCell}>
                          <a href={links.events} style={styles.button}>Choisir mon atelier</a>
                        </td>
                      </tr>
                    </Table>
                    <p style={{ ...styles.text, margin: "20px 0 0" }}>
                      <a href={links.tickets} style={styles.link}>Voir mes tickets</a>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td className="pad" style={{ ...styles.pad, paddingTop: "44px" }}>
                    <h2 style={{ ...styles.heading, margin: "0 0 18px" }}>Et maintenant ?</h2>
                    <Table>
                      {STEPS.map((step) => (
                        <tr key={step.title}>
                          <td style={{ paddingBottom: "12px" }}>
                            <Table>
                              <tr>
                                <td style={{ ...styles.step, backgroundColor: step.color }}>
                                  <p style={styles.stepTitle}>{step.title}</p>
                                  <p style={{ ...styles.text, margin: "4px 0 0" }}>{step.text}</p>
                                </td>
                              </tr>
                            </Table>
                          </td>
                        </tr>
                      ))}
                    </Table>
                  </td>
                </tr>
                <tr>
                  <td className="pad" style={{ ...styles.pad, paddingTop: "36px" }}>
                    <h2 style={{ ...styles.heading, margin: "0 0 8px" }}>Ta commande</h2>
                    <Table>
                      {rows.map(([label, value], index) => {
                        const line = index < rows.length - 1 ? styles.line : undefined
                        return (
                          <tr key={label}>
                            <td style={{ ...styles.label, ...line }}>{label}</td>
                            <td align="right" style={{ ...styles.value, ...line }}>{value}</td>
                          </tr>
                        )
                      })}
                    </Table>
                    <p style={{ ...styles.text, margin: "28px 0 40px" }}>
                      <strong>Une question ?</strong> Réponds simplement à ce mail.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td className="pad" style={styles.footer}>
                    <p style={{ ...styles.text, margin: "0", fontWeight: "700" }}>Jérémie Alcaraz</p>
                    <p style={{ ...styles.small, margin: "6px 0 0", color: "#dcd3f3" }}>
                      Tu reçois ce mail parce que tu as acheté un Ticket Violet.
                    </p>
                    <p style={{ ...styles.small, margin: "12px 0 0" }}>
                      <a href={links.contact} style={styles.footerLink}>Contact</a>
                      {" \u00a0 "}
                      <a href={links.legal} style={styles.footerLink}>Mentions légales</a>
                    </p>
                  </td>
                </tr>
              </Table>
            </td>
          </tr>
        </Table>
      </Body>
    </Html>
  )
}

function ticketVioletText(data: OrderConfirmationEmailData): string {
  const links = siteLinks(data.siteUrl)
  return [
    TITLE,
    `${PREVIEW}\nChoisis ton atelier quand tu veux.`,
    `Choisir mon atelier : ${links.events}\nVoir mes tickets : ${links.tickets}`,
    `Et maintenant ?\n${STEPS.map((step, index) => `${index + 1}. ${step.title}. ${step.text}`).join("\n")}`,
    `Ta commande\n${orderRows(data).map(([label, value]) => `${label} : ${value}`).join("\n")}`,
    "Une question ? Réponds simplement à ce mail.",
    `Jérémie Alcaraz\nTu reçois ce mail parce que tu as acheté un Ticket Violet.\nContact : ${links.contact}\nMentions légales : ${links.legal}`,
  ].join("\n\n")
}

/** L'image voyage dans le mail : le site de dev est protégé, Gmail ne pourrait pas l'y chercher. Sans elle, le titre est écrit. */
export async function renderTicketVioletEmail(
  data: OrderConfirmationEmailData,
  imageFile: URL = IMAGE_FILE,
): Promise<RenderedTransactionalEmail> {
  const image = await readFile(imageFile).catch((error) => {
    console.error("[email/ticket-violet] image missing, sending without it:", error?.message ?? error)
    return null
  })
  const { html } = await renderReactEmail(<TicketVioletEmail data={data} withImage={image !== null} />)

  return {
    subject: SUBJECT,
    html,
    text: ticketVioletText(data),
    replyTo: REPLY_TO,
    attachments: image
      ? [{ filename: "ticket-violet.png", content: image.toString("base64"), encoding: "base64", contentType: "image/png", cid: IMAGE_CID }]
      : [],
  }
}

const styles = {
  body: { margin: "0", backgroundColor: "#f4f1f8", fontFamily: '"Trebuchet MS", Verdana, Arial, sans-serif', color: "#241c3d" },
  page: { padding: "36px 12px", backgroundColor: "#f4f1f8" },
  mail: { maxWidth: "600px", margin: "0 auto", backgroundColor: "#ffffff", borderRadius: "28px", overflow: "hidden", color: "#241c3d" },
  top: { backgroundColor: "#dcd3f3" },
  title: { margin: "0", fontSize: "32px", lineHeight: "1.25", fontWeight: "700", color: "#241c3d" },
  image: { display: "block", width: "100%", height: "auto", border: "0", color: "#241c3d" },
  pad: { paddingLeft: "44px", paddingRight: "44px" },
  lead: { margin: "0", fontSize: "18px", lineHeight: "1.55" },
  text: { fontSize: "16px", lineHeight: "1.5" },
  small: { fontSize: "14px", lineHeight: "1.55" },
  heading: { fontSize: "24px", lineHeight: "1.25" },
  buttonCell: { backgroundColor: "#241c3d", borderRadius: "99px" },
  button: { display: "inline-block", padding: "17px 34px", color: "#ffffff", fontSize: "18px", lineHeight: "1.2", fontWeight: "700", textDecoration: "none" },
  link: { color: "#241c3d", fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "4px" },
  step: { borderRadius: "20px", padding: "20px 24px" },
  stepTitle: { margin: "0", fontSize: "18px", lineHeight: "1.35", fontWeight: "700" },
  label: { padding: "12px 12px 12px 0", color: "#5b5272", fontSize: "16px", lineHeight: "1.4" },
  value: { padding: "12px 0", fontSize: "16px", lineHeight: "1.4", fontWeight: "700" },
  line: { borderBottom: "1px solid #e4deee" },
  footer: { backgroundColor: "#241c3d", color: "#ffffff", padding: "28px 44px 30px" },
  footerLink: { color: "#ffffff" },
} satisfies Record<string, React.CSSProperties>
