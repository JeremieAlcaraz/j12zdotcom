# Audit accessibilité visuelle — 2026-05-21

Issue: #802
Parent epic: #801
Environnement audité: `https://dev.jeremiealcaraz.com`

## Objectif

Cartographier les problèmes de lisibilité visuelle avant correction, sans modifier le code applicatif : tailles typographiques trop petites, contrastes faibles, cibles interactives trop petites et hiérarchie visuelle confuse.

## Pages auditées

Audit desktop `1440×1100` et mobile `390×844` :

- `/`
- `/shop/formation-notion`
- `/shop`
- `/events`
- `/blog`
- `/blog/productivite-douce`
- `/blog/organiser-sa-semaine-sans-se-durcir`
- `/contact`

Des screenshots et mesures DOM ont été générés localement pendant l’audit. Les artefacts lourds ne sont pas versionnés pour éviter de polluer le repo.

## Résumé exécutif

| Priorité | Zone | Problème | Issue recommandée |
|---|---|---|---|
| P1 | `/shop/formation-notion` | Micro-textes à 12–13px, cartes denses, lien agenda trop petit | #803 |
| P1 | `/events` | Grand vide vertical après la hero, contenu à venir peu découvrable | #804 ou issue dédiée |
| P1 | Articles blog | Badges/catégories et labels éditoriaux avec contraste faible | #804 |
| P1 | Blog/recherche | Filtres et boutons de fermeture sous la cible tactile de 44px | #804 |
| P2 | Header/footer | Liens sociaux et micro-badges petits | #804 |
| P2 | Contact | Titre gradient parfois peu contrasté selon le segment de couleur | #804 |
| P2 | `/shop` | Labels produit et aide “Glisse pour explorer” autour de 12px | #804 |

## Détails par zone

### `/shop/formation-notion`

Page prioritaire confirmée.

Constats :

- Plusieurs labels utiles sont autour de `12px` : `FORMATION NOTION · PRODUCTIVITÉ DOUCE`, signature de témoignage, micro-labels de section.
- Les textes de cartes sont lisibles en desktop mais deviennent denses en mobile.
- Le lien `Ouvrir l’agenda dans un nouvel onglet` a une hauteur visuelle trop faible pour une cible tactile confortable.
- Le bloc calendrier peut apparaître comme un grand rectangle sombre pendant le chargement.

Recommandations :

- Passer les labels utiles à `14px` minimum ou renforcer leur contraste/espacement.
- Augmenter la lisibilité des textes de cartes/bullets en mobile.
- Transformer le lien agenda en cible de 44px minimum.
- Ajouter un état de chargement plus explicite au calendrier.

### `/events`

Constats :

- La hero est lisible, mais la section `Événements à venir` crée un grand vide vertical.
- Sur mobile, ce vide donne l’impression que la page se termine alors qu’elle continue.
- Les dates d’event comme `Jeu 18 Juin · 12h30` sont autour de `12px`.
- L’indication `Scrollez pour explorer` est trop discrète.

Recommandations :

- Réduire la réserve verticale.
- Rapprocher la liste/cartes d’événements du titre.
- Augmenter la lisibilité des dates et labels d’event.

### `/blog` et articles

Constats :

- Listing blog : métadonnées autour de `12px` (`Pensé avec douceur`, dates, auteur).
- Filtres catégorie autour de `36px` de hauteur, sous la cible tactile recommandée.
- Articles : badges de catégorie et labels éditoriaux (`PRODUCTIVITÉ`, `PRENDRE SOIN`, `À ESSAYER CETTE SEMAINE`, `INTENTION`) visuellement faibles et/ou détectés avec contraste insuffisant.
- Boutons de fermeture/recherche autour de `28–40px` selon le contexte.

Recommandations :

- Normaliser les badges et labels éditoriaux avec un contraste stable.
- Augmenter les filtres et boutons secondaires à une cible de 44px.
- Éviter les métadonnées utiles sous `14px`.

### `/shop`

Constats :

- Labels produits (`TEMPLATE NOTION`, `OUTIL DIGITAL`) autour de `12px`.
- Indication `Glisse pour explorer` autour de `12px`.

Recommandation : corriger via un pattern partagé de labels shop plutôt qu’un patch isolé.

### `/contact`

Constats :

- La page est globalement lisible.
- Le titre gradient `Fais-moi signe !` peut perdre du contraste selon le segment de couleur.
- Le micro-texte `Promis, pas de spam...` est petit mais non critique.

Recommandation : vérifier une variante de gradient/ombre pour garantir la lisibilité du titre.

### Accueil

Constat : pas de problème majeur sur la zone principale. Les points relevés sont surtout transverses : bandeau beta, footer, icônes sociales.

## Critères de correction proposés

- Texte courant : viser `16px` minimum.
- Labels utiles : éviter `< 14px`.
- Contraste texte normal : viser `4.5:1`.
- Texte large/gras : viser `3:1` minimum.
- Cibles interactives : viser `44×44px` minimum.
- Éviter les grandes zones vides qui masquent la présence de contenu.

## Découpage recommandé

Issues existantes :

- #803 — Corriger la lisibilité de la page formation Notion.
- #804 — Corriger les problèmes transverses de typo et contraste.
- #805 — Valider l’accessibilité visuelle après corrections.

Issues optionnelles si #804 devient trop large :

- Réduire le vide et améliorer la découvrabilité de la page events.
- Normaliser badges et labels éditoriaux des articles blog.
- Agrandir les cibles interactives globales header/footer/recherche.

## Conclusion

L’audit confirme le ressenti initial : les problèmes sont transverses, mais les zones les plus prioritaires sont `/shop/formation-notion`, `/events` et les métadonnées/badges du blog. Les corrections peuvent rester ciblées : page formation Notion + quelques patterns partagés, sans refonte globale du design system.
