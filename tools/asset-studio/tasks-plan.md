# Tasks Plan — Event Cover Generator (v2 — SVG-first)

## Vision
Source of truth = SVG composable React.
Trois sorties : SVG inline animé (site), HTML/CSS overlay (éditeur), WebP/PNG export (réseaux).
Une page /demo affiche 3 cards avec covers animés pour valider le rendu.

---

## Phase 1 — SVG Core Architecture

- [ ] T01 Créer CoverSVG — composant SVG root 1200×630
  Depends on: -
  Changes: src/components/svg/CoverSVG.tsx, src/types/event.ts (update)
  Benefits: Source de vérité SVG ; toutes les couches s'y greffent
  Tests: Render → SVG 1200×630 visible dans le DOM avec viewBox correct
  Commit: feat(svg): add CoverSVG root component 1200×630

- [ ] T02 Créer BackgroundLayer SVG (gradient + shapes décoratifs)
  Depends on: T01
  Changes: src/components/svg/BackgroundLayer.tsx
  Benefits: Fond premium avec gradient, blobs ou formes géométriques SVG
  Tests: Render dans CoverSVG → fond visible, pas de débordement
  Commit: feat(svg): add BackgroundLayer with gradient and decorative shapes

- [ ] T03 Créer CalendarIcon SVG pur (day + month dynamiques)
  Depends on: T01
  Changes: src/components/svg/CalendarIcon.tsx
  Benefits: Calendrier 100% SVG, animable, exportable fidèlement
  Tests: <CalendarIcon day={21} month="MAR" /> → SVG correct avec texte dynamique
  Commit: feat(svg): rewrite CalendarIcon as pure SVG component

- [ ] T04 Créer MascotLayer SVG (inline SVG, posture prop)
  Depends on: T01
  Changes: src/components/svg/MascotLayer.tsx
  Benefits: Mascotte inline dans le SVG root, posture=pointing/waving/neutral
  Tests: Render avec posture="pointing" → SVG mascotte visible bottom-left
  Commit: feat(svg): add MascotLayer with posture support (inline SVG)

- [ ] T05 Créer TextLayer SVG (titre + subtitle)
  Depends on: T01
  Changes: src/components/svg/TextLayer.tsx
  Benefits: Titre et sous-titre positionnés dans le SVG, wrap géré
  Tests: Titre long (>40 chars) → wrap correct, pas de débordement
  Commit: feat(svg): add TextLayer for title and subtitle in SVG

- [ ] T06 Assembler CoverSVG avec toutes les couches
  Depends on: T02, T03, T04, T05
  Changes: src/components/svg/CoverSVG.tsx
  Benefits: Cover complet rendu en SVG depuis un seul composant
  Tests: Render avec event sample → toutes zones visibles, proportions correctes
  Commit: feat(svg): assemble CoverSVG with all layers

---

## Phase 2 — Animations CSS sur SVG

- [ ] T07 Animation float mascotte (CSS keyframes sur #mascot)
  Depends on: T04, T06
  Changes: src/components/svg/MascotLayer.tsx, src/index.css
  Benefits: Mascotte flotte doucement → dynamisme léger pour le site
  Tests: Page chargée → mascotte mouvement vertical subtil (3-5px, 3s ease)
  Commit: feat(anim): add float animation on mascot SVG group

- [ ] T08 Animation pulse CalendarIcon (CSS sur #calendar)
  Depends on: T03, T06
  Changes: src/components/svg/CalendarIcon.tsx, src/index.css
  Benefits: Calendrier pulse subtilement → attire l'œil sur la date
  Tests: Calendrier pulse (scale 1→1.03→1, 2s ease-in-out, infini)
  Commit: feat(anim): add pulse animation on CalendarIcon SVG group

- [ ] T09 Animation fade-in staggered au chargement
  Depends on: T06
  Changes: src/index.css, src/components/svg/CoverSVG.tsx
  Benefits: Apparition élégante des couches en cascade (bg → mascot → text → meta)
  Tests: Rechargement → couches apparaissent dans l'ordre avec délai
  Commit: feat(anim): add staggered fade-in on CoverSVG layers

---

## Phase 3 — Export WebP/PNG

- [ ] T10 Hook useSVGExport — SVG DOM → canvas → PNG download
  Depends on: T06
  Changes: src/hooks/useSVGExport.ts
  Benefits: Export fidèle depuis le SVG natif (canvas natif, pas de lib)
  Tests: Clic export → fichier .png téléchargé, dimensions 1200×630
  Commit: feat(export): add useSVGExport hook (SVG → canvas → PNG)

- [ ] T11 Bouton export dans l'UI
  Depends on: T10
  Changes: src/components/ExportButton.tsx, src/App.tsx
  Benefits: UX : un clic → PNG prêt à partager sur les réseaux
  Tests: Clic → download déclenché, image correcte
  Commit: feat(ui): add ExportButton wired to useSVGExport

---

## Phase 4 — Page Demo (3 cards animées)

- [ ] T12 Setup routing React Router (/ éditeur, /demo galerie)
  Depends on: T06
  Changes: src/main.tsx, src/App.tsx, src/pages/DemoPage.tsx
  Benefits: Navigation entre éditeur et démo sans rechargement
  Tests: /demo → page visible ; / → éditeur intact
  Commit: feat(routing): add React Router with /demo route

- [ ] T13 3 EventData samples variés pour la démo
  Depends on: T12
  Changes: src/data/demoEvents.ts
  Benefits: 3 events fictifs couvrant Meetup / Workshop / Session
  Tests: Import → 3 objets valides (title, date, location, posture)
  Commit: feat(data): add 3 demo event samples

- [ ] T14 Composant DemoCard (cover SVG animé + métadonnées)
  Depends on: T12, T13
  Changes: src/components/DemoCard.tsx
  Benefits: Card avec le cover SVG animé → projection réelle du rendu site
  Tests: 3 cards sur /demo, chaque cover animé fonctionne indépendamment
  Commit: feat(demo): add DemoCard with animated CoverSVG

- [ ] T15 Layout DemoPage — grille 3 cards responsive
  Depends on: T14
  Changes: src/pages/DemoPage.tsx
  Benefits: Galerie /demo avec 3 covers animés côte à côte, vibe "site événement"
  Tests: /demo → grille lisible desktop + mobile, animations actives
  Commit: feat(demo): add DemoPage grid layout with 3 animated covers

---

## Phase 5 — Éditeur connecté au SVG

- [ ] T16 Connecter EventForm → CoverSVG (live preview)
  Depends on: T06, T15
  Changes: src/App.tsx, src/components/EventForm.tsx
  Benefits: Toute modification du form → cover SVG mis à jour en temps réel
  Tests: Changer le titre → SVG mis à jour instantanément
  Commit: feat(editor): wire EventForm to CoverSVG for live preview

---

## Notes techniques
- react-router-dom : à installer pour T12
- Animations : CSS pur (keyframes), pas de GSAP/Framer Motion
- Export : canvas natif + toBlob, pas de html-to-image
- SVG composants dans src/components/svg/ (nouveau dossier)
