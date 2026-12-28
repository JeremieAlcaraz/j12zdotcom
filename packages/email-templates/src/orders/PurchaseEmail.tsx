import * as React from "react"
import { attachMailImage, MailButton, siteLinks, SoftEmail, softStyles as styles, Table } from "../layout/SoftEmail"
import { renderReactEmail } from "../render"
import type { OrderConfirmationEmailData, RenderedTransactionalEmail } from "../types"

const IMAGE_CID = "image-achat"
const COACHING_BOOKING_URL = "https://cal.com/jeremiealcaraz/coaching-notion"
const STEP_COLORS = ["#f8e9ee", "#c9e1e9", "#fbe7a9"]

type PurchaseMail = {
  subject: string
  preview: string
  title: string
  image: string
  imageColor: string
  lead: string[]
  button?: { label: string; href: string }
  link?: { label: string; href: string }
  steps?: { title: string; items: Array<{ title: string; text: string }> }
  product: string
  reason: string
}

function purchaseMail(data: OrderConfirmationEmailData): PurchaseMail {
  const links = siteLinks(data.siteUrl)

  switch (data.purchase) {
    case "ticket":
      return {
        subject: "Ton Ticket Violet est à toi",
        preview: "Il est déjà dans ton espace, et il n’expire pas.",
        title: "Merci ! Ton Ticket Violet est à toi",
        image: "mail-ticket-violet.png",
        imageColor: "#dcd3f3",
        lead: ["Il est déjà dans ton espace, et il n’expire pas.", "Choisis ton atelier quand tu veux."],
        button: { label: "Choisir mon atelier", href: links.events },
        link: { label: "Voir mes tickets", href: links.tickets },
        steps: {
          title: "Et maintenant ?",
          items: [
            { title: "Choisis ton atelier", text: "Prends la date et le sujet qui te font envie." },
            { title: "Confirme ta place", text: "Ton ticket part seulement à ce moment-là." },
            { title: "Regarde tes mails", text: "Tu y trouves le lien et une invitation pour ton agenda." },
          ],
        },
        product: "Ticket Violet",
        reason: "Tu reçois ce mail parce que tu as acheté un Ticket Violet.",
      }
    case "ticket-without-account":
      return {
        subject: "Il me manque ton compte pour ajouter ton ticket",
        preview: "Crée-le, puis réponds à ce mail.",
        title: "Merci ! Plus qu’une étape",
        image: "mail-compte.png",
        imageColor: "#dcd3f3",
        lead: ["Ton paiement est bien arrivé, mais je n’ai pas trouvé ton compte."],
        button: { label: "Créer mon compte", href: links.signup },
        steps: {
          title: "Pour recevoir ton ticket",
          items: [
            { title: "Crée ton compte", text: "Utilise l’adresse qui a reçu ce mail." },
            { title: "Réponds à ce mail", text: "Dis-moi juste que ton compte est prêt." },
            { title: "Reçois ton ticket", text: "Je l’ajoute à ton espace, et il n’expire pas." },
          ],
        },
        product: "Ticket Violet",
        reason: "Tu reçois ce mail parce que tu as acheté un Ticket Violet.",
      }
    case "coaching": {
      const isPack = (data.sessions ?? 1) > 1
      return {
        subject: isPack ? "Ton carnet de coaching est confirmé" : "Ta séance de coaching est confirmée",
        preview: "Réserve la date qui t’arrange.",
        title: "Merci, c’est tout bon !",
        image: "mail-commande.png",
        imageColor: "#84b8c9",
        lead: ["Ton paiement est bien arrivé.", isPack ? "Il ne reste qu’à choisir ta première date." : "Il ne reste qu’à choisir ta date."],
        button: { label: "Réserve maintenant", href: COACHING_BOOKING_URL },
        steps: {
          title: "Et maintenant ?",
          items: [
            { title: "Choisis ton créneau", text: "Prends le jour et l’heure qui t’arrangent." },
            { title: "Regarde tes mails", text: "Tu y trouves le lien de la visio et une invitation pour ton agenda." },
            { title: "Note ce qui te bloque", text: "On part de tes vraies questions, sur ton propre espace." },
          ],
        },
        product: isPack ? `Coaching Notion, ${data.sessions}\u00a0sessions` : "Coaching Notion, 1\u00a0session",
        reason: `Tu reçois ce mail parce que tu as acheté ${isPack ? "un carnet" : "une séance"} de coaching.`,
      }
    }
    case "template":
      if (!data.downloadUrl) {
        console.error("[email/purchase] TEMPLATE SANS LIEN :", data.productName, data.stripeSessionId)
        return defaultMail(data)
      }
      return {
        subject: "Ton template Notion est prêt",
        preview: "Le lien est dans ce mail.",
        title: "Merci, c’est tout bon !",
        image: "mail-commande.png",
        imageColor: "#84b8c9",
        lead: ["Ton template est prêt.", "Tu peux l’ouvrir tout de suite."],
        button: { label: "Ouvrir mon template", href: data.downloadUrl },
        steps: {
          title: "Et maintenant ?",
          items: [
            { title: "Ouvre ton template", text: "Clique sur le bouton juste au-dessus." },
            { title: "Copie-le chez toi", text: "Dans Notion, choisis « Dupliquer »." },
            { title: "Garde ce mail", text: "Tu retrouves ton lien ici quand tu veux." },
          ],
        },
        product: data.productName ?? "Template Notion",
        reason: "Tu reçois ce mail parce que tu as acheté un template.",
      }
    default:
      return defaultMail(data)
  }
}

function defaultMail(data: OrderConfirmationEmailData): PurchaseMail {
  return {
    subject: "Merci pour ton achat",
    preview: "Ton paiement est bien arrivé.",
    title: "Merci, c’est tout bon !",
    image: "mail-commande.png",
    imageColor: "#84b8c9",
    lead: ["Ton paiement est bien arrivé."],
    product: data.productName ?? "Ton achat",
    reason: "Tu reçois ce mail parce que tu as fait un achat sur mon site.",
  }
}

function orderRows(product: string, { amountTotal, currency = "eur", paidAt, stripeSessionId }: OrderConfirmationEmailData): Array<[string, string]> {
  const rows: Array<[string, string]> = []
  if (amountTotal !== undefined) {
    const amount = new Intl.NumberFormat("fr-FR", { style: "currency", currency: currency.toUpperCase() })
    rows.push([product, amount.format(amountTotal / 100)])
  }
  if (paidAt) {
    rows.push(["Payé le", new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(paidAt))])
  }
  if (stripeSessionId) rows.push(["Référence", `#${stripeSessionId.slice(-12)}`])
  return rows
}

function PurchaseEmail({ mail, data, withImage }: { mail: PurchaseMail; data: OrderConfirmationEmailData; withImage: boolean }) {
  const rows = orderRows(mail.product, data)

  return (
    <SoftEmail
      preview={mail.preview}
      title={mail.title}
      imageColor={mail.imageColor}
      imageCid={withImage ? IMAGE_CID : undefined}
      reason={mail.reason}
      siteUrl={data.siteUrl}
    >
      <tr>
        <td className="pad" align="center" style={{ ...styles.pad, paddingTop: "36px" }}>
          <p style={styles.lead}>
            {mail.lead.map((line, index) => (
              <React.Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </React.Fragment>
            ))}
          </p>
          {mail.button ? <MailButton {...mail.button} /> : null}
          {mail.link ? (
            <p style={{ ...styles.text, margin: "20px 0 0" }}>
              <a href={mail.link.href} style={styles.link}>{mail.link.label}</a>
            </p>
          ) : null}
        </td>
      </tr>
      {mail.steps ? (
        <tr>
          <td className="pad" style={{ ...styles.pad, paddingTop: "44px" }}>
            <h2 style={{ ...styles.heading, margin: "0 0 18px" }}>{mail.steps.title}</h2>
            <Table>
              {mail.steps.items.map((step, index) => (
                <tr key={step.title}>
                  <td style={{ paddingBottom: "12px" }}>
                    <Table>
                      <tr>
                        <td style={{ ...styles.step, backgroundColor: STEP_COLORS[index] }}>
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
      ) : null}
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
    </SoftEmail>
  )
}

function purchaseText(mail: PurchaseMail, data: OrderConfirmationEmailData): string {
  const links = siteLinks(data.siteUrl)
  return [
    mail.title,
    mail.lead.join("\n"),
    ...(mail.button ? [[mail.button, ...(mail.link ? [mail.link] : [])].map((link) => `${link.label} : ${link.href}`).join("\n")] : []),
    ...(mail.steps ? [`${mail.steps.title}\n${mail.steps.items.map((step, index) => `${index + 1}. ${step.title}. ${step.text}`).join("\n")}`] : []),
    `Ta commande\n${orderRows(mail.product, data).map(([label, value]) => `${label} : ${value}`).join("\n")}`,
    "Une question ? Réponds simplement à ce mail.",
    `Jérémie Alcaraz\n${mail.reason}\nContact : ${links.contact}\nMentions légales : ${links.legal}`,
  ].join("\n\n")
}

export async function renderPurchaseEmail(
  data: OrderConfirmationEmailData,
  imageFolder?: URL,
): Promise<RenderedTransactionalEmail> {
  const mail = purchaseMail(data)
  const attachments = await attachMailImage(mail.image, IMAGE_CID, imageFolder)
  const { html } = await renderReactEmail(<PurchaseEmail mail={mail} data={data} withImage={attachments.length > 0} />)

  return {
    subject: mail.subject,
    html,
    text: purchaseText(mail, data),
    attachments,
  }
}
