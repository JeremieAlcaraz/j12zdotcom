import * as React from "react"
import { attachMailImage, MailButton, siteLinks, SoftEmail, softStyles as styles, Table } from "../layout/SoftEmail"
import { renderReactEmail } from "../render"
import type { DeleteAccountEmailData, RenderedTransactionalEmail } from "../types"

const IMAGE_CID = "image-suppression"
const SUBJECT = "Confirme la suppression de ton compte"
const TITLE = "Tu veux vraiment partir ?"
const LEAD = ["Tu as demandé à supprimer ton compte.", "Rien n’est effacé tant que tu n’as pas confirmé."]
const BUTTON = "Continuer la suppression"
const BLOCKS = [
  { title: "Ce qui sera effacé", text: "Ton compte, tes connexions (mot de passe et Google), ta page publique, ton adresse de facturation, ta carte enregistrée pour payer, tes tickets, tes Love Coins et tes avis. Tes ateliers à venir sont annulés.", color: "#f8e9ee" },
  { title: "Ce qui est conservé", text: "Tes commandes et tes factures pour la comptabilité, tes ateliers passés, et tes commentaires sans ton nom.", color: "#c9e1e9" },
]
const LINK_NOTE = "Le lien marche pendant 1 heure, sur un appareil où tu es connecté·e."
const NOT_YOU = "Ce n’est pas toi ? Ignore ce mail, ton compte ne bouge pas."
const REASON = "Tu reçois ce mail parce que la suppression de ton compte a été demandée."

export async function renderDeleteAccountEmail(
  { confirmUrl, siteUrl }: DeleteAccountEmailData,
  imageFolder?: URL,
): Promise<RenderedTransactionalEmail> {
  const attachments = await attachMailImage("mail-suppression.png", IMAGE_CID, imageFolder)
  const { html } = await renderReactEmail(
    <SoftEmail
      preview="Rien n’est effacé tant que tu n’as pas confirmé."
      title={TITLE}
      imageColor="#f8e9ee"
      imageCid={attachments.length > 0 ? IMAGE_CID : undefined}
      reason={REASON}
      siteUrl={siteUrl}
    >
      <tr>
        <td className="pad" align="center" style={{ ...styles.pad, paddingTop: "36px" }}>
          <p style={styles.lead}>{LEAD[0]}<br />{LEAD[1]}</p>
          <MailButton href={confirmUrl} label={BUTTON} />
          <p style={{ ...styles.text, margin: "20px 0 0" }}>{LINK_NOTE}</p>
        </td>
      </tr>
      <tr>
        <td className="pad" style={{ ...styles.pad, paddingTop: "36px" }}>
          <Table>
            {BLOCKS.map(({ title, text, color }) => (
              <tr key={title}>
                <td style={{ paddingBottom: "12px" }}>
                  <Table>
                    <tr>
                      <td style={{ ...styles.step, backgroundColor: color }}>
                        <h2 style={styles.stepTitle}>{title}</h2>
                        <p style={{ ...styles.text, margin: "4px 0 0" }}>{text}</p>
                      </td>
                    </tr>
                  </Table>
                </td>
              </tr>
            ))}
          </Table>
          <p style={{ ...styles.text, margin: "20px 0 40px" }}>{NOT_YOU}</p>
        </td>
      </tr>
    </SoftEmail>,
  )
  const links = siteLinks(siteUrl)

  return {
    subject: SUBJECT,
    html,
    text: [
      TITLE,
      LEAD.join("\n"),
      `${BUTTON} : ${confirmUrl}\n${LINK_NOTE}`,
      ...BLOCKS.map(({ title, text }) => `${title}\n${text}`),
      NOT_YOU,
      `Jérémie Alcaraz\n${REASON}\nContact : ${links.contact}\nMentions légales : ${links.legal}`,
    ].join("\n\n"),
    attachments,
  }
}
