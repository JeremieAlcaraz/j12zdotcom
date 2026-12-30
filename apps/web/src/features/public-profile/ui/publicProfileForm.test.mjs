import { describe, expect, it } from "bun:test"
import { buildProfilePatch, completeUrl, linkProblem, newLink, toFormState, withLinkType } from "./publicProfileForm"

const link = patch => ({ ...newLink(), ...patch })
const form = patch => ({ ...toFormState(null, "Camille Test"), ...patch })

describe("liens du profil public", () => {
  it("complète seulement un vrai nom de site", () => {
    expect(completeUrl(" exemple.fr/moi ")).toBe("https://exemple.fr/moi")
    expect(completeUrl("www.instagram.com/@camille")).toBe("https://www.instagram.com/@camille")
    expect(completeUrl("HTTP://exemple.fr")).toBe("http://exemple.fr")
    for (const url of ["javascript:alert(1)", "camille@exemple.fr", "exemple", "ftp://exemple.fr", "", "pas une adresse"]) expect(completeUrl(url)).toBe(url)
  })

  it("explique une adresse impossible, et laisse attendre une ligne vide", () => {
    for (const url of ["javascript:alert(1)", "data:text/html,x", "ftp://exemple.fr", "mailto:a@exemple.fr"]) expect(linkProblem(link({ url })).message).toContain("https://")
    for (const url of ["exemple", "https://", "https://exemple", "https://a b.fr", "https://banque.fr@exemple.fr", "https://https://exemple.fr"]) expect(linkProblem(link({ url }))?.field).toBe("url")
    expect(linkProblem(link({ url: "exemple.fr", label: " " }))?.field).toBe("label")
    for (const url of ["", "  ", "exemple.fr", "http://exemple.fr:8080/a?b=c"]) expect(linkProblem(link({ url }))).toBeNull()
  })

  it("n'envoie pas la ligne vide, et ne touche pas aux liens tant qu'une adresse est incomplète", () => {
    const done = link({ url: "exemple.fr" })
    expect(buildProfilePatch(form({ socialLinks: [done, newLink()] })).patch.socialLinks).toEqual([{ type: "website", label: "Site", url: "https://exemple.fr" }])
    const waiting = buildProfilePatch(form({ headline: "Bonjour", socialLinks: [done, link({ url: "https://exe" })] }))
    expect(waiting.patch).not.toHaveProperty("socialLinks")
    expect(waiting.patch.headline).toBe("Bonjour")
  })

  it("garde le champ du nom quand le nom tapé ressemble à celui du type", () => {
    const other = withLinkType(newLink(), "other")
    expect(other).toMatchObject({ label: "Autre", hasOwnName: true })
    expect(withLinkType({ ...other, label: "Mon site" }, "website")).toMatchObject({ label: "Mon site", hasOwnName: true })
    expect(withLinkType(other, "x")).toMatchObject({ label: "X", hasOwnName: false })
  })
})
