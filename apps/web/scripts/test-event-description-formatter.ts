import assert from 'node:assert/strict'
import { formatEventDescription } from '../src/features/events/lib/formatEventDescription'

function assertIdempotent(input: string) {
  const first = formatEventDescription(input)
  const second = formatEventDescription(first.formatted)
  assert.equal(second.formatted, first.formatted)
  return first
}

function run() {
  // 1) baseline: raw -> structured sections + practical bold labels + idempotent
  {
    const raw = `Atelier Notion pour mieux gérer ses projets.
Objectif: arrêter de s'éparpiller.
Pour qui: freelance, solopreneur, étudiant.
Programme
Introduction Notion
Méthode projets
Q&A
Date: 22/10/2024
Heure: 18h30
Lieu: En ligne (Google Meet)
Inscription via la page event.`

    const first = assertIdempotent(raw)
    assert.equal(first.meta.changed, true)
    assert.ok(first.formatted.includes('## Ce que tu vas apprendre'))
    assert.ok(first.formatted.includes('## Pour qui'))
    assert.ok(first.formatted.includes('## Programme'))
    assert.ok(first.formatted.includes('## Infos pratiques'))
    assert.ok(first.formatted.includes('\n---\n'))
    assert.ok(!first.formatted.includes('## CTA'))
    assert.ok(first.formatted.includes('**Date** : 22/10/2024'))
    assert.ok(first.formatted.includes('**Heure** : 18h30'))
    assert.ok(first.formatted.includes('**Lieu** : En ligne (Google Meet)'))
  }

  // 2) already formatted markdown should stay stable
  {
    const preformatted = `Atelier Notion pour mieux gérer ses projets.

## Ce que tu vas apprendre

- Arrêter de t'éparpiller

## Pour qui

- Freelance
- Solopreneur

## Programme

- Intro
- Méthode

## Infos pratiques

- **Date** : 22/10/2024
- **Heure** : 18h30
- **Lieu** : En ligne

---

Réserve ta place`

    const first = assertIdempotent(preformatted)
    assert.ok(first.formatted.includes('## Infos pratiques'))
    assert.ok(first.formatted.includes('\n---\n'))
    assert.ok(!first.formatted.includes('## CTA'))
  }

  // 3) mixed bullets should normalize and be stable
  {
    const mixed = `Objectif: Mieux organiser ses priorités
Programme
• Introduction
- Atelier pratique
1. Questions/réponses
Date: 03/11/2026
Lieu: Paris`

    const first = assertIdempotent(mixed)
    assert.ok(first.formatted.includes('## Programme'))
    assert.ok(first.formatted.includes('- Introduction'))
    assert.ok(first.formatted.includes('- Atelier pratique'))
    assert.ok(first.formatted.includes('- Questions/réponses'))
  }

  // 4) no double-bold on already bold practical labels
  {
    const alreadyBold = `Infos pratiques
**Date** : 01/01/2027
**Heure** : 10h00
**Lieu** : En ligne`

    const first = assertIdempotent(alreadyBold)
    assert.ok(!first.formatted.includes('****Date****'))
    assert.ok(!first.formatted.includes('****Heure****'))
    assert.ok(!first.formatted.includes('****Lieu****'))
  }

  // 5) markdown headings should not become bullets under previous sections
  {
    const withHeadings = `## Programme
- Bloc 1
- Bloc 2

## Infos pratiques
Date: 05/05/2027
Lieu: Lyon

## CTA
Inscription via formulaire`

    const first = assertIdempotent(withHeadings)
    assert.ok(first.formatted.includes('\n## Infos pratiques\n'))
    assert.ok(!first.formatted.includes('- ## Infos pratiques'))
    assert.ok(first.formatted.includes('\n---\n'))
    assert.ok(!first.formatted.includes('- ## CTA'))
  }

  // 6) whitespace normalization stable
  {
    const noisy = `

Atelier productivité


Objectif: clarifier ses tâches


Date: 10/10/2026

Heure: 09h00

`
    const first = assertIdempotent(noisy)
    assert.ok(first.formatted.includes('Atelier productivité'))
    assert.ok(!/\n{3,}/.test(first.formatted))
  }

  // 7) empty input safe
  {
    const first = formatEventDescription('   ')
    assert.equal(first.formatted, '')
    assert.equal(first.meta.changed, false)
    assert.ok(first.meta.warnings.includes('empty-input'))
  }
}

run()
console.log('✅ test-event-description-formatter passed')
