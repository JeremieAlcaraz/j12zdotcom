import { Body, Button, Container, Head, Html, Img, Preview, Section, Text } from "@react-email/components"
import * as React from "react"
import { renderReactEmail } from "../render"
import { resolveEditorialCampaignEmail, resolveEditorialEventEmail } from "../editorial-email-manifests"
import type { EditorialCampaignEmailRequest, EditorialEventEmailData, EditorialEventEmailBlock, EditorialEventEmailRequest, RenderedTransactionalEmail } from "../types"

function safeUrl(value: string): string {
  const url = new URL(value)
  if (url.protocol !== "https:") throw new Error("Editorial email URLs must use HTTPS")
  return url.toString()
}

export function validateEditorialEventEmailData(data: EditorialEventEmailData): void {
  if (!data.subject.trim() || !data.preview.trim()) throw new Error("Editorial email subject and preview are required")
  for (const block of data.blocks) {
    if (block.type === "image" || block.type === "cta" || block.type === "event-card") safeUrl(block.url)
    if (block.type === "apology-card") safeUrl(block.src)
    if (block.type === "resources") block.items.forEach(item => safeUrl(item.url))
    if (block.type === "signature" && block.lines.length === 0) throw new Error("Editorial email signatures require at least one line")
  }
}

function Block({ block }: { block: EditorialEventEmailBlock }) {
  if (block.type === "image") return <a href={safeUrl(block.url)}><Img src={safeUrl(block.src)} alt={block.alt} width={block.variant === "content" ? "540" : "600"} style={block.variant === "content" ? styles.contentImage : styles.hero} /></a>
  if (block.type === "apology-card") return <><Text style={styles.apologyTitle}>{block.title}</Text><Text style={styles.apologyText}>{block.text}</Text><Text style={styles.apologyDetail}>{block.detail}</Text>{block.note ? <Text style={styles.apologyNote}>{block.note}</Text> : null}<Img src={safeUrl(block.src)} alt={block.alt} width="160" style={styles.apologyImage} /></>
  if (block.type === "heading") return <Text style={styles.heading}>{block.text}</Text>
  if (block.type === "paragraph") return <Text style={styles.body}>{block.text}</Text>
  if (block.type === "fine-print") return <Text style={styles.finePrint}>{block.text}</Text>
  if (block.type === "resources") return <Section>{block.items.map(item => <a key={item.url} href={safeUrl(item.url)} style={styles.button}>{item.label}</a>)}</Section>
  if (block.type === "cta") return <Section style={styles.primaryCtaSection}><Button href={safeUrl(block.url)} style={styles.primaryCta}>{block.label} 💜</Button></Section>
  if (block.type === "event-card") return <a href={safeUrl(block.url)} style={styles.card}><Img src={safeUrl(block.imageUrl)} alt={block.imageAlt} width="540" style={styles.cardImage} /><Section style={styles.cardText}><Text style={styles.cardTitle}>{block.title}</Text><Text style={styles.cardMeta}>{block.meta}</Text><Text style={styles.cardLink}>{block.label} →</Text></Section></a>
  return <Text style={styles.signature}>{block.lines.map((line, index) => <React.Fragment key={`${line}-${index}`}>{index > 0 ? <><br /><br /></> : null}{line}</React.Fragment>)}</Text>
}

async function renderEditorialEmailData(
  data: EditorialEventEmailData,
  footerReason: string,
): Promise<RenderedTransactionalEmail> {
  validateEditorialEventEmailData(data)
  const element = <Html lang="fr"><Head /><Preview>{data.preview}</Preview><Body style={styles.page}><Container style={styles.container}>{data.blocks.map((block, index) => <Block key={`${block.type}-${index}`} block={block} />)}<Section style={styles.footer}><Text style={styles.footerText}>Jérémie Alcaraz</Text><Text style={styles.footerText}>{footerReason}</Text></Section></Container></Body></Html>
  const { html, text } = await renderReactEmail(element)
  return { subject: data.subject, html, text }
}

export async function renderEditorialEventEmail({ request }: { request: EditorialEventEmailRequest }): Promise<RenderedTransactionalEmail> {
  return renderEditorialEmailData(
    resolveEditorialEventEmail(request.editorialId, request.firstName),
    "Vous recevez cet email car vous êtes inscrit·e à un événement.",
  )
}

export async function renderEditorialCampaignEmail({ request }: { request: EditorialCampaignEmailRequest }): Promise<RenderedTransactionalEmail> {
  return renderEditorialEmailData(
    resolveEditorialCampaignEmail(request.campaignId, request.firstName),
    "Vous recevez cet email car vous avez un compte sur jeremiealcaraz.com.",
  )
}

const styles = {
  page: { backgroundColor: "#f7f3f8", color: "#31283a", fontFamily: "Arial, Helvetica, sans-serif", margin: "0", padding: "24px 0" },
  container: { backgroundColor: "#ffffff", borderRadius: "24px", maxWidth: "600px", margin: "0 auto", overflow: "hidden" as const },
  hero: { display: "block", width: "100%", height: "auto", border: "0", margin: "0 0 24px" },
  contentImage: { border: "0", borderRadius: "14px", display: "block", height: "auto", margin: "0 30px 24px", maxWidth: "540px", width: "calc(100% - 60px)" },
  body: { color: "#31283a", fontSize: "16px", lineHeight: "1.65", margin: "0 30px 18px" },
  finePrint: { color: "#7c7482", fontSize: "12px", fontStyle: "italic", lineHeight: "1.5", margin: "-4px 30px 18px" },
  heading: { color: "#5c3570", fontSize: "22px", fontWeight: "700", lineHeight: "1.25", margin: "28px 30px 14px" },
  apologyImage: { border: "0", borderRadius: "14px", display: "block", height: "auto", margin: "14px 30px 28px", maxWidth: "160px", width: "100%" },
  apologyTitle: { color: "#31283a", fontSize: "16px", fontWeight: "700", margin: "24px 30px 8px" },
  apologyText: { color: "#31283a", fontSize: "15px", lineHeight: "1.55", margin: "0 30px 8px" },
  apologyDetail: { color: "#31283a", fontSize: "15px", lineHeight: "1.55", margin: "0 30px 8px" },
  apologyNote: { color: "#9a3412", fontSize: "15px", lineHeight: "1.55", margin: "0 30px" },
  button: { backgroundColor: "#70418a", borderRadius: "10px", color: "#ffffff", display: "inline-block", fontWeight: "700", margin: "0 0 18px 30px", padding: "12px 18px", textDecoration: "none" },
  primaryCtaSection: { margin: "4px 30px 34px" },
  primaryCta: { backgroundColor: "#5c3570", borderRadius: "10px", color: "#ffffff", display: "inline-block", fontSize: "15px", fontWeight: "700", lineHeight: "1.2", padding: "13px 20px", textDecoration: "none" },
  card: { border: "1px solid #eadff4", borderRadius: "18px", color: "#31283a", display: "block", margin: "0 30px 32px", overflow: "hidden", textDecoration: "none" },
  cardImage: { display: "block", width: "100%", height: "auto" },
  cardText: { backgroundColor: "#fffafc", padding: "18px" },
  cardTitle: { color: "#5c3570", fontSize: "18px", fontWeight: "700", margin: "0 0 4px" },
  cardMeta: { fontSize: "15px", lineHeight: "1.55", margin: "0 0 4px" },
  cardLink: { color: "#70418a", fontWeight: "700", margin: "0" },
  signature: { color: "#31283a", fontSize: "16px", lineHeight: "1.65", margin: "0 30px 34px" },
  footer: { backgroundColor: "#f9fafb", borderTop: "1px solid #f3f4f6", padding: "24px 30px" },
  footerText: { color: "#9ca3af", fontSize: "12px", lineHeight: "1.6", margin: "0 0 4px" },
}
