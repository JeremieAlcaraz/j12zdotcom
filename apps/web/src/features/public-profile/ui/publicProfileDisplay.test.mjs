import { describe, expect, it } from "bun:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { eventDay, eventNote, eventSummary } from "./publicProfileDisplay"
import SoftPublicProfileView from "./SoftPublicProfileView"

const upcoming = { slug: "a", title: "Atelier A", startAt: "2027-01-21T11:30:00.000Z", location: "En ligne", status: "upcoming", url: "/events/a" }
const past = { slug: "b", title: "Atelier B", date: "août 2026", status: "past", url: "/events/b" }
const render = profile => renderToStaticMarkup(createElement(SoftPublicProfileView, { profile: { profileName: "camille", displayName: "Camille", socialLinks: [], ...profile } }))

describe("page publique", () => {
  it("donne le jour et l'heure de Paris", () => {
    expect(eventDay(upcoming.startAt)).toEqual({ weekday: "jeu.", day: "21", month: "janvier" })
    expect(eventNote(upcoming)).toBe("12 h 30, en ligne")
    expect(eventSummary(upcoming)).toBe("Jeudi 21 janvier, en ligne")
    expect(eventNote(past)).toBe("Déjà suivi")
  })

  it("n'invente rien quand la page est vide", () => {
    const html = render({ headline: null, bio: null })
    expect(html).toContain("Camille")
    expect(html).not.toMatch(/Designer|rituels|Ses badges|Ses ateliers|2026/)
  })

  it("montre les ateliers, sans bouton de replay", () => {
    const html = render({ events: [upcoming, past] })
    expect(html).toContain("Y aller aussi")
    expect(html).toContain("Déjà suivi")
    expect(html).not.toMatch(/replay|Agenda/i)
  })
})
