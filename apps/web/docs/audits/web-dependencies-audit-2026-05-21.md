# Audit dépendances web — 2026-05-21

Issue: #832  
Scope: `apps/web`, `pnpm-lock.yaml`, dépendances directes et transitives du workspace.

## Résumé

- `apps/web` déclare **89 dépendances directes** : 67 `dependencies` + 22 `devDependencies`.
- `pnpm-lock.yaml` référence **1506 packages** transitifs au niveau monorepo.
- `pnpm --filter @jeremie/web list --depth Infinity --parseable` liste **1291 entrées** pour le graphe installé côté web.
- Après l’essai Cal.com Atoms, **aucune dépendance `@calcom/atoms`, `@stripe/react-stripe-js` ou `@stripe/stripe-js` n’est conservée**.

Le chiffre `1506` est donc le graphe transitif complet du monorepo, pas un ajout Cal.com. Il reste néanmoins élevé et mérite un nettoyage par petits lots.

## Commandes utilisées

```bash
node -e "const p=require('./apps/web/package.json'); console.log(Object.keys(p.dependencies||{}).length, Object.keys(p.devDependencies||{}).length)"

python3 - <<'PY'
from pathlib import Path
text=Path('pnpm-lock.yaml').read_text().splitlines()
in_packages=False; count=0
for line in text:
    if line.startswith('packages:'):
        in_packages=True; continue
    if in_packages:
        if line and not line.startswith(' ') and line.endswith(':'):
            break
        if line.startswith('  ') and not line.startswith('    ') and line.strip().endswith(':'):
            count+=1
print(count)
PY

pnpm --filter @jeremie/web list --depth 0 --json
pnpm --filter @jeremie/web list --depth Infinity --parseable | wc -l
pnpm --filter @jeremie/web why <package>
rg "from ['\"]<package>|from ['\"]<package>/|import\(['\"]<package>|require\(['\"]<package>" apps/web --glob '!node_modules' --glob '!dist' --glob '!.astro'
```

## Ce qui explique une grande partie du volume

### 1. Stack Astro/Vite/Tailwind

Packages concernés : `astro`, `@astrojs/*`, `vite`, `tailwindcss`, `@tailwindcss/vite`, `sharp`, `sass`, `vite-tsconfig-paths`, etc.

Ces dépendances sont normales pour le build web. Elles tirent beaucoup d’outillage transitif, mais ne sont pas de bons candidats à suppression sans refonte.

### 2. Auth UI / Better Auth

`@daveyplate/better-auth-ui` entraîne de nombreux peers et sous-composants : Radix, React Hook Form, captcha, QR code, etc.

Exemples confirmés par `pnpm why` :

- `@radix-ui/react-dialog` est peer de `@daveyplate/better-auth-ui`.
- `@radix-ui/react-slot` est peer de `@daveyplate/better-auth-ui` et transitive de plusieurs Radix packages.
- `@hookform/resolvers`, `react-hook-form`, `input-otp`, `class-variance-authority` sont aussi attendus par Better Auth UI.

Ces packages ne sont pas toujours importés directement dans `apps/web/src`, mais peuvent être nécessaires pour satisfaire les peers de l’auth UI. Ne pas les supprimer en bloc.

### 3. Workspace packages métier

`apps/web` dépend de plusieurs workspaces :

- `@jeremie/auth`
- `@jeremie/core`
- `@jeremie/db`
- `@jeremie/domain`
- `@jeremie/mailing`
- `@jeremie/sdk`
- `@jeremie/shared`
- `@jeremie/tokens`
- `@jeremie/ui`

Ces dépendances améliorent le typage et le partage de logique, mais elles peuvent aussi ramener des dépendances serveur dans le graphe web. Exemple : `@aws-sdk/client-ses` et `nodemailer` viennent aussi via `@jeremie/mailing` / `@jeremie/core`.

## Candidats à investigation prioritaire

Ces packages n’ont pas de référence d’import directe trouvée dans `apps/web/src`, `apps/web/scripts`, `apps/web/e2e` ou la config web, ou semblent redondants avec une dépendance workspace/transitive. Ils ne doivent pas être supprimés sans PR dédiée + build.

### Lot A — faibles risques probables

| Package | Pourquoi suspect | Action recommandée |
| --- | --- | --- |
| `dev` | Package npm nommé `dev`, aucune référence applicative trouvée. Peut être une installation accidentelle. | Créer une issue de suppression ciblée, puis `type-check` + `build`. |
| `pnpm` | Utilisé comme package manager via Corepack/scripts, pas comme bibliothèque runtime web. | Vérifier si un script importe réellement l’API JS `pnpm`; sinon retirer de `apps/web`. |
| `prop-types` | Aucun import direct ; déjà tiré par des transitives de `@daveyplate/better-auth-ui`. | Tester suppression directe. |
| `astro-font` | Pas d’import dans `astro.config.ts`; les fonts semblent servies localement via CSS/assets. | Vérifier historique puis tester suppression. |
| `@astrojs/rss` | Aucun import direct trouvé ; les routes Atom/RSS semblent custom. | Vérifier routes feed, puis tester suppression. |
| `disqus-react` | Aucun import direct trouvé ; les commentaires semblent gérés autrement. | Vérifier ancien système comments/blog, puis tester suppression. |

### Lot B — probablement redondants avec workspaces

| Package | Observation | Action recommandée |
| --- | --- | --- |
| `@aws-sdk/client-ses` | Pas d’import direct web ; présent via `@jeremie/mailing` / `@jeremie/core`. | Retirer seulement si aucune route web ne l’importe directement. |
| `nodemailer` | Pas d’import direct web ; présent via `@jeremie/mailing`. | Même stratégie que SES. |
| `gsap` | Pas d’import direct dans `apps/web`; utilisé par `@jeremie/ui`. | Tester suppression directe côté web si `@jeremie/ui` le déclare bien. |
| `@justinribeiro/lite-youtube` | Pas d’import direct web ; utilisé par `@jeremie/ui`. | Tester suppression directe côté web si shortcode/UI continue de builder. |

### Lot C — peers à ne pas toucher sans audit auth

Ces packages peuvent sembler inutilisés par recherche statique, mais ils satisfont des peers de `@daveyplate/better-auth-ui` :

- `@radix-ui/react-*`
- `@hookform/resolvers`
- `react-hook-form`
- `input-otp`
- `class-variance-authority`

Action recommandée : ne pas les supprimer individuellement avant un audit spécifique du bundle/auth UI.

## Checks de garde pour chaque suppression future

Pour chaque mini-PR de nettoyage :

```bash
pnpm --filter @jeremie/web type-check
pnpm --filter @jeremie/web build
```

Si la dépendance touche un script :

```bash
pnpm --filter @jeremie/web <script-concerné>
```

Si elle touche auth/commentaires/shop : faire aussi un probe runtime léger sur Acacia ou local.

## Issues de nettoyage proposées

1. **Supprimer les dépendances web accidentelles probables**  
   Scope : `dev`, `pnpm`, `prop-types`, `astro-font`, `@astrojs/rss`, `disqus-react`.  
   Complexité : c1/c2 selon résultat build.

2. **Retirer les doublons web couverts par les workspaces**  
   Scope : `@aws-sdk/client-ses`, `nodemailer`, `gsap`, `@justinribeiro/lite-youtube`.  
   Complexité : c2, car il faut vérifier les imports indirects et le packaging workspace.

3. **Auditer le bloc auth UI / Radix peers**  
   Scope : `@daveyplate/better-auth-ui` et peers Radix/RHF.  
   Complexité : c2/c3 ; ne pas faire en même temps qu’un nettoyage large.

## Conclusion

Le total de 1506 packages est élevé mais cohérent avec un monorepo Astro + auth UI + workspaces métier. La meilleure stratégie n’est pas un grand ménage global, mais 2-3 issues ciblées avec suppression progressive et checks systématiques.
