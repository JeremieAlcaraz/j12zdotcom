import { Button, Hr, Img, Section, Text } from "@react-email/components"
import * as React from "react"
import { BaseEmail } from "../layout/BaseEmail"
import { renderReactEmail } from "../render"
import type { OrderConfirmationEmailData, RenderedTransactionalEmail } from "../types"
import { renderTicketVioletEmail } from "./TicketVioletEmail"

export function orderConfirmationSubject(productName: string): string {
  return `Confirmation de commande — ${productName}`
}

function formatAmount(amountInCents?: number, currency = "eur"): string {
  if (!amountInCents) return ""
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100)
}

export function OrderConfirmationEmail({
  customerEmail,
  productName = "votre commande",
  amountTotal,
  currency,
  stripeSessionId,
  productImageUrl,
  downloadUrl,
  testimonialUrl,
}: OrderConfirmationEmailData) {
  const amount = formatAmount(amountTotal, currency)
  const shortRef = stripeSessionId ? stripeSessionId.slice(-12) : null

  return (
    <BaseEmail preview={`Votre commande "${productName}" est confirmée${amount ? ` — ${amount}` : ""}`} footerReason="Vous recevez cet email car vous avez effectué un achat.">
      {productImageUrl ? (
        <Section style={styles.imageSection}>
          <Img src={productImageUrl} alt={productName} width="480" style={styles.productImage} />
        </Section>
      ) : null}

      <Text style={styles.eyebrow}>Confirmation de commande</Text>
      <Text style={styles.heading}>Merci pour votre achat ✦</Text>
      <Text style={styles.body}>Bonjour, votre paiement a bien été reçu. Voici le récapitulatif de votre commande.</Text>

      <Hr style={styles.hr} />

      <Section style={styles.card}>
        <InfoRow label="Produit" value={productName} />
        {amount ? <InfoRow label="Total" value={amount} highlight /> : null}
        {shortRef ? <InfoRow label="Référence" value={`#${shortRef}`} /> : null}
        {customerEmail ? <InfoRow label="Email" value={customerEmail} /> : null}
      </Section>

      {downloadUrl ? (
        <Section style={styles.ctaSection}>
          <Button href={downloadUrl} style={styles.primaryButton}>Accéder à ma commande →</Button>
        </Section>
      ) : null}

      {testimonialUrl ? (
        <Section style={styles.ctaSection}>
          <Button href={testimonialUrl} style={styles.secondaryButton}>Partager mon témoignage (+30 💜) →</Button>
        </Section>
      ) : null}

      <Text style={styles.footnote}>Une question ? Répondez simplement à cet email.</Text>
    </BaseEmail>
  )
}

function InfoRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Section style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={highlight ? styles.valueHighlight : styles.value}>{value}</Text>
    </Section>
  )
}

export async function renderOrderConfirmationEmail(data: OrderConfirmationEmailData): Promise<RenderedTransactionalEmail> {
  if (data.ticketVioletCredited) return renderTicketVioletEmail(data)

  const productName = data.productName ?? "votre commande"
  const { html, text } = await renderReactEmail(<OrderConfirmationEmail {...data} productName={productName} />)
  return { subject: orderConfirmationSubject(productName), html, text, attachments: [] }
}

const styles = {
  imageSection: { margin: "0 0 24px", textAlign: "center" as const },
  productImage: { borderRadius: "12px", maxWidth: "100%", display: "block", margin: "0 auto", objectFit: "cover" as const },
  eyebrow: { color: "#9333ea", fontSize: "12px", fontWeight: "600", letterSpacing: "0.1em", textTransform: "uppercase" as const, margin: "0 0 12px" },
  heading: { color: "#111827", fontSize: "28px", fontWeight: "700", lineHeight: "1.2", margin: "0 0 16px" },
  body: { color: "#6b7280", fontSize: "15px", lineHeight: "1.6", margin: "0 0 24px" },
  hr: { borderColor: "#f3f4f6", margin: "24px 0" },
  card: { backgroundColor: "#fafafa", borderRadius: "12px", border: "1px solid #f3f4f6", padding: "24px" },
  row: { marginBottom: "12px" },
  label: { color: "#9ca3af", fontSize: "13px", margin: "0 0 4px" },
  value: { color: "#111827", fontSize: "14px", fontWeight: "500", margin: "0" },
  valueHighlight: { color: "#111827", fontSize: "15px", fontWeight: "700", margin: "0" },
  ctaSection: { margin: "24px 0 0" },
  primaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#4f3fd4", color: "#ffffff", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px" },
  secondaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#ffffff", color: "#4f3fd4", border: "1.5px solid #4f3fd4", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px" },
  footnote: { color: "#9ca3af", fontSize: "13px", lineHeight: "1.6", margin: "24px 0 0" },
}
