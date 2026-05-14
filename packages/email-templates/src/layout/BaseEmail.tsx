import { Body, Container, Head, Html, Preview, Section, Text } from "@react-email/components"
import * as React from "react"

type BaseEmailProps = {
  preview: string
  children: React.ReactNode
  footerReason?: string
  jsonLd?: string | null
}

export function BaseEmail({ preview, children, footerReason, jsonLd }: BaseEmailProps) {
  return (
    <Html lang="fr">
      <Head>{jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null}</Head>
      <Preview>{preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.header}>
            <Text style={styles.logo}>✦ Jérémie Alcaraz</Text>
          </Section>
          <Section style={styles.content}>{children}</Section>
          <Section style={styles.footer}>
            <Text style={styles.footerText}>Jérémie Alcaraz · j12z</Text>
            <Text style={styles.footerText}>{footerReason ?? "Vous recevez cet email suite à une action sur jeremiealcaraz.com."}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const styles = {
  body: {
    backgroundColor: "#fdf8f4",
    fontFamily: "Inter, Arial, sans-serif",
    margin: "0",
    padding: "40px 0",
  },
  container: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    maxWidth: "560px",
    margin: "0 auto",
    overflow: "hidden" as const,
    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
  },
  header: {
    backgroundColor: "#fdf2f8",
    borderBottom: "1px solid #fce7f3",
    padding: "24px 40px",
  },
  logo: {
    color: "#9333ea",
    fontSize: "18px",
    fontWeight: "700",
    letterSpacing: "0.05em",
    margin: "0",
  },
  content: {
    padding: "40px",
  },
  footer: {
    backgroundColor: "#f9fafb",
    borderTop: "1px solid #f3f4f6",
    padding: "24px 40px",
  },
  footerText: {
    color: "#9ca3af",
    fontSize: "12px",
    lineHeight: "1.6",
    margin: "0 0 4px",
  },
}
