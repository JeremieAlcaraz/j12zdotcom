import { readFile } from "node:fs/promises"
import { Body, Head, Html, Preview } from "@react-email/components"
import * as React from "react"
import type { RenderedTransactionalEmail } from "../types"

const IMAGE_FOLDER = new URL("../../assets/", import.meta.url)

export function siteLinks(siteUrl = "https://jeremiealcaraz.com") {
  const origin = siteUrl.replace(/\/+$/, "")
  return {
    events: `${origin}/events`,
    tickets: `${origin}/auth/settings`,
    signup: `${origin}/auth/signup`,
    contact: `${origin}/contact`,
    legal: `${origin}/mentions-legales`,
  }
}

export function Table({ children, style, width = "100%" }: { children: React.ReactNode; style?: React.CSSProperties; width?: string }) {
  return (
    <table role="presentation" width={width} cellPadding={0} cellSpacing={0} border={0} style={style}>
      <tbody>{children}</tbody>
    </table>
  )
}

export function MailButton({ href, label }: { href: string; label: string }) {
  return (
    <Table width="auto" style={{ margin: "28px auto 0" }}>
      <tr>
        <td style={softStyles.buttonCell}>
          <a href={href} style={softStyles.button}>{label}</a>
        </td>
      </tr>
    </Table>
  )
}

type SoftEmailProps = {
  preview: string
  title: string
  imageColor: string
  /** Identifiant de l'image jointe. Absent : le titre est écrit. */
  imageCid?: string
  reason: string
  siteUrl?: string
  /** Lignes de tableau (<tr>) entre l'image et le pied de page. */
  children: React.ReactNode
}

/** Cadre commun des mails : dessin en haut, contenu, pied de page. */
export function SoftEmail({ preview, title, imageColor, imageCid, reason, siteUrl, children }: SoftEmailProps) {
  const links = siteLinks(siteUrl)
  const top = { backgroundColor: imageColor, ...(imageCid ? {} : { padding: "40px 24px" }) }

  return (
    <Html lang="fr">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <style>{"@media (max-width: 480px) { .page { padding: 12px !important } .pad { padding-left: 24px !important; padding-right: 24px !important } }"}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={softStyles.body}>
        <Table>
          <tr>
            <td className="page" align="center" style={softStyles.page}>
              <Table style={softStyles.mail}>
                <tr>
                  <td align="center" style={top}>
                    <h1 style={softStyles.title}>
                      {imageCid ? <img src={`cid:${imageCid}`} width="600" alt={title} style={softStyles.image} /> : title}
                    </h1>
                  </td>
                </tr>
                {children}
                <tr>
                  <td className="pad" style={softStyles.footer}>
                    <p style={{ ...softStyles.text, margin: "0", fontWeight: "700" }}>Jérémie Alcaraz</p>
                    <p style={{ ...softStyles.small, margin: "6px 0 0", color: "#dcd3f3" }}>
                      {reason}
                    </p>
                    <p style={{ ...softStyles.small, margin: "12px 0 0" }}>
                      <a href={links.contact} style={softStyles.footerLink}>Contact</a>
                      {" \u00a0 "}
                      <a href={links.legal} style={softStyles.footerLink}>Mentions légales</a>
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

/** L'image voyage dans le mail : le site de dev est protégé, Gmail ne pourrait pas l'y chercher. Sans elle, le titre est écrit. */
export async function attachMailImage(
  file: string,
  cid: string,
  folder: URL = IMAGE_FOLDER,
): Promise<NonNullable<RenderedTransactionalEmail["attachments"]>> {
  const image = await readFile(new URL(file, folder)).catch((error) => {
    console.error("[email] image missing, sending without it:", error?.message ?? error)
    return null
  })
  return image
    ? [{ filename: file, content: image.toString("base64"), encoding: "base64", contentType: "image/png", cid }]
    : []
}

export const softStyles = {
  body: { margin: "0", backgroundColor: "#f4f1f8", fontFamily: '"Trebuchet MS", Verdana, Arial, sans-serif', color: "#241c3d" },
  page: { padding: "36px 12px", backgroundColor: "#f4f1f8" },
  mail: { maxWidth: "600px", margin: "0 auto", backgroundColor: "#ffffff", borderRadius: "28px", overflow: "hidden", color: "#241c3d" },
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
