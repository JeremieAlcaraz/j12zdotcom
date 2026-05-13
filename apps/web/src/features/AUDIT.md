# Features conformance audit

Scope: `apps/web/src/features/*` compared against the required skeleton from `features/README.md`.

Required for conformity: `index.ts`, `README.md`, `ui/`.

| Feature | Status | index.ts | README.md | ui/ | model/ | lib/ | islands/ | Missing required |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `about` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | — | — | — |
| `auth` | ✅ Conforme | ✅ | ✅ | ✅ | — | — | — | — |
| `blog` | ❌ Non conforme | — | ✅ | ✅ | — | — | ✅ | index.ts |
| `contact` | ✅ Conforme | ✅ | ✅ | ✅ | — | — | — | — |
| `events` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | ✅ | — | — |
| `faq` | ❌ Non conforme | — | ✅ | ✅ | — | — | ✅ | index.ts |
| `not-found` | ❌ Non conforme | — | ✅ | ✅ | — | — | — | index.ts |
| `now` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | — | — | — |
| `search` | ❌ Non conforme | — | ✅ | — | — | — | — | index.ts, ui/ |
| `shop` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| `testimonials` | ❌ Non conforme | — | ✅ | ✅ | — | — | — | index.ts |
| `user` | ✅ Conforme | ✅ | ✅ | ✅ | — | — | — | — |

**Summary:** 7/12 conformes, 5/12 non conformes.

## Recommended next normalization steps

1. Add `index.ts` for non-conforming features (`blog`, `faq`, `not-found`, `search`, `testimonials`).
2. Add `ui/` folder to `search` (move current files under `search/ui` and keep hooks under `search/lib` or `search/model`).
3. Keep optional folders (`model`, `lib`, `islands`) only when they add value.