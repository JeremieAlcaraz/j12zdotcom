# Features conformance audit

Scope: `apps/web/src/features/*` compared against the minimum vital contract in `features/README.md`.

Minimum vital required: `index.ts` + `README.md` + `ui/` + at least one logic area (`model|lib|islands|other non-ui subfolder`).

| Feature | Status | index.ts | README.md | ui/ | logic area | non-ui subfolders | Missing |
|---|---|---:|---:|---:|---:|---|---|
| `auth` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | gate | — |
| `blog` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | rss,islands,components,dev | — |
| `events` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | model,lib | — |
| `search` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | lib | — |
| `shop` | ✅ Conforme | ✅ | ✅ | ✅ | ✅ | islands,content,model,lib,presentation | — |

**Summary:** 5/5 conformes, 0/5 non conformes.