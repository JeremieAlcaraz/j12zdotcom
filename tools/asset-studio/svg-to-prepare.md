Les fichiers SVG à préparer

todoux-pointing.svg

Description : Todoux debout, bras/patte tendu vers la droite (ou légèrement en diagonale vers le haut-droite). Regard
orienté vers la droite. C'est la posture principale — il pointe vers le titre. Corps entier visible, fond transparent.

todoux-waving.svg

Description : Todoux debout, une patte levée en l'air comme un signe de bienvenue. Regard vers l'observateur. Posture
plus décontractée. Fond transparent.

todoux-neutral.svg

Description : Todoux debout, posture calme, bras le long du corps. Regard droit devant. Posture de fallback quand aucune
interaction spécifique n'est requise. Fond transparent.

---

Où les placer :
src/assets/mascots/
├── todoux-pointing.svg
├── todoux-waving.svg
└── todoux-neutral.svg

---

Tes 3 fichiers SVG à créer

┌─────────────────────┬───────────────────────┬───────────────────────────────────────────────┐
│ Fichier │ Posture │ Description │
├─────────────────────┼───────────────────────┼───────────────────────────────────────────────┤
│ todoux-pointing.svg │ Bras tendu → droite │ Posture principale, guide l'œil vers le titre │
├─────────────────────┼───────────────────────┼───────────────────────────────────────────────┤
│ todoux-waving.svg │ Patte levée en l'air │ Accueil, regard vers l'observateur │
├─────────────────────┼───────────────────────┼───────────────────────────────────────────────┤
│ todoux-neutral.svg │ Bras le long du corps │ Fallback calme │
└─────────────────────┴───────────────────────┴───────────────────────────────────────────────┘

Contraintes techniques communes :

- viewBox="0 0 200 300" (portrait 2:3)
- Fond transparent (pas de background ni rect de fond)
- Corps entier visible

Où les déposer : src/assets/mascots/ (le dossier sera créé en T01)

---

Le tasks-plan est mis à jour avec T08 comme étape dédiée aux assets Todoux, bien positionnée avant le layout engine. Tu
peux les créer à ton rythme — rien ne t'en empêche de commencer T01–T07 en parallèle.
