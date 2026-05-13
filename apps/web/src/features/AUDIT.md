# Features conformance audit

Scope: `apps/web/src/features/*` compared against the required skeleton from `features/README.md`.

Required for conformity: `index.ts`, `README.md`, `ui/`.

| Feature | Status | index.ts | README.md | ui/ | model/ | lib/ | islands/ | Missing required |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `about` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | — | — | — |
| `auth` | ✅ Conforme | ✅ | ✅ | ✅ | — | — | — | — |
| `blog` | ✅ Conforme | ✅ | ✅ | ✅ | — | — | ✅ | — |
| `events` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | ✅ | — | — |
| `search` | ✅ Conforme | ✅ | ✅ | ✅ | — | ✅ | — | — |
| `shop` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |

**Summary:** 6/6 conformes, 0/6 non conformes.