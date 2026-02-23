import { Button, Hr, Img, Section, Text } from "@react-email/components"
import * as React from "react"
import { Base } from "./layout/Base"

export function orderConfirmationSubject(productName: string): string {
  return `Confirmation de commande — ${productName}`
}

export interface OrderConfirmationProps {
  customerEmail: string
  productName: string
  amountTotal: number // en centimes
  currency: string
  stripeSessionId: string
  productImageUrl?: string
  downloadUrl?: string
}

function formatAmount(amountInCents: number, currency: string): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100)
}

export function OrderConfirmation({
  customerEmail,
  productName,
  amountTotal,
  currency,
  stripeSessionId,
  productImageUrl,
  downloadUrl,
}: OrderConfirmationProps) {
  const amount = formatAmount(amountTotal, currency)
  const shortRef = stripeSessionId.slice(-12)

  return (
    <Base preview={`Votre commande "${productName}" est confirmée — ${amount}`}>

      {/* Image produit (si disponible) */}
      {productImageUrl && (
        <Section style={styles.imageSection}>
          <Img src={productImageUrl} alt={productName} width="480" style={styles.productImage} />
        </Section>
      )}

      {/* Titre */}
      <Text style={styles.eyebrow}>Confirmation de commande</Text>
      <Text style={styles.heading}>Merci pour votre achat ✦</Text>
      <Text style={styles.body}>
        Bonjour, votre paiement a bien été reçu. Voici le récapitulatif de votre commande.
      </Text>

      <Hr style={styles.hr} />

      {/* Récap commande */}
      <Section style={styles.card}>
        <Section style={styles.row}>
          <Text style={styles.label}>Produit</Text>
          <Text style={styles.value}>{productName}</Text>
        </Section>
        <Section style={styles.row}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.valueHighlight}>{amount}</Text>
        </Section>
        <Section style={styles.row}>
          <Text style={styles.label}>Référence</Text>
          <Text style={styles.ref}>#{shortRef}</Text>
        </Section>
        <Section style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{customerEmail}</Text>
        </Section>
      </Section>

      <Hr style={styles.hr} />

      {/* CTA téléchargement (produit numérique) */}
      {downloadUrl && (
        <Section style={styles.downloadSection}>
          <Button href={downloadUrl} style={styles.downloadButton}>
            Accéder à votre fichier →
          </Button>
        </Section>
      )}

      {/* CTA boutique */}
      <Section style={styles.ctaSection}>
        <Button href="https://jeremiealcaraz.com/equipment" style={styles.button}>
          Retour à la boutique
        </Button>
      </Section>

      <Text style={styles.footnote}>Une question ? Répondez simplement à cet email.</Text>

    </Base>
  )
}

const styles = {
  imageSection: {
    margin: "0 0 24px",
    textAlign: "center" as const,
  },
  productImage: {
    borderRadius: "12px",
    maxWidth: "100%",
    display: "block",
    margin: "0 auto",
    objectFit: "cover" as const,
  },
  eyebrow: {
    color: "#9333ea",
    fontSize: "12px",
    fontWeight: "600",
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    margin: "0 0 12px",
  },
  heading: {
    color: "#111827",
    fontSize: "28px",
    fontWeight: "700",
    lineHeight: "1.2",
    margin: "0 0 16px",
  },
  body: {
    color: "#6b7280",
    fontSize: "15px",
    lineHeight: "1.6",
    margin: "0 0 24px",
  },
  hr: {
    borderColor: "#f3f4f6",
    margin: "24px 0",
  },
  card: {
    backgroundColor: "#fafafa",
    borderRadius: "12px",
    border: "1px solid #f3f4f6",
    padding: "24px",
  },
  row: {
    display: "flex" as const,
    justifyContent: "space-between" as const,
    marginBottom: "12px",
  },
  label: {
    color: "#9ca3af",
    fontSize: "13px",
    margin: "0",
  },
  value: {
    color: "#111827",
    fontSize: "13px",
    fontWeight: "500",
    margin: "0",
    textAlign: "right" as const,
  },
  valueHighlight: {
    color: "#9333ea",
    fontSize: "16px",
    fontWeight: "700",
    margin: "0",
    textAlign: "right" as const,
  },
  ref: {
    color: "#6b7280",
    fontFamily: "monospace",
    fontSize: "12px",
    margin: "0",
    textAlign: "right" as const,
  },
  downloadSection: {
    textAlign: "center" as const,
    margin: "8px 0 16px",
  },
  downloadButton: {
    backgroundColor: "#7c3aed",
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "700",
    padding: "14px 32px",
    textDecoration: "none",
    display: "inline-block",
  },
  ctaSection: {
    textAlign: "center" as const,
    margin: "8px 0 24px",
  },
  button: {
    backgroundColor: "#9333ea",
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "600",
    padding: "12px 28px",
    textDecoration: "none",
  },
  footnote: {
    color: "#9ca3af",
    fontSize: "13px",
    textAlign: "center" as const,
    margin: "0",
  },
}
