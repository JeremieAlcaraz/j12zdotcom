import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { ShopCoverSVG } from '../components/svg/ShopCoverSVG'
import { PlaygroundNavbar } from '../components/PlaygroundNavbar'
import { SHOP_OFFERS } from '../data/shopOffers'
import type {
  ShopCoverFormat,
  ShopCoverPreset,
  ShopCoverSpec,
  ShopCoverTypology,
  ShopCoverVariant,
} from '../types/shop-cover'

type PlannedOutput = {
  variant: ShopCoverVariant
  format: ShopCoverFormat
  outputName: string
}

const TYPOLOGIES: ShopCoverTypology[] = [
  'service-standard',
  'service-déclaratif',
  'produit-standard',
  'ticket-déclaratif',
]

const PRESETS: ShopCoverPreset[] = ['template', 'service', 'ticket']

const ASSET_OPTIONS = [
  { key: 'cover', label: 'cover (4:5)' },
  { key: 'gallery_1', label: 'gallery-1 (4:5)' },
  { key: 'gallery_2', label: 'gallery-2 (4:5)' },
  { key: 'hero_declarative', label: 'hero (16:9)' },
  { key: 'calendar_block_visual', label: 'calendar-block (16:9)' },
] as const

const OVERRIDE_VARIANTS = ['gallery-1', 'gallery-2', 'hero', 'calendar-block'] as const

type OverrideVariant = (typeof OVERRIDE_VARIANTS)[number]

const OVERRIDE_LABELS: Record<OverrideVariant, string> = {
  'gallery-1': 'gallery-1',
  'gallery-2': 'gallery-2',
  hero: 'hero',
  'calendar-block': 'calendar-block',
}

function toPreset(typology: ShopCoverTypology): ShopCoverPreset {
  if (typology === 'produit-standard') return 'template'
  if (typology === 'ticket-déclaratif') return 'ticket'
  return 'service'
}

function plannedOutputs(requiredAssets: string): PlannedOutput[] {
  const required = new Set(requiredAssets.split('|').map(s => s.trim()).filter(Boolean))
  const outputs: PlannedOutput[] = []

  if (required.has('cover')) {
    outputs.push({ variant: 'cover', format: 'portrait', outputName: 'cover.svg' })
    outputs.push({ variant: 'cover-square', format: 'square', outputName: 'cover-square.svg' })
  }
  if (required.has('gallery_1')) outputs.push({ variant: 'gallery-1', format: 'portrait', outputName: 'gallery-1.svg' })
  if (required.has('gallery_2')) outputs.push({ variant: 'gallery-2', format: 'portrait', outputName: 'gallery-2.svg' })
  if (required.has('hero_declarative')) outputs.push({ variant: 'hero', format: 'hero', outputName: 'hero.svg' })
  if (required.has('calendar_block_visual')) {
    outputs.push({ variant: 'calendar-block', format: 'calendar', outputName: 'calendar-block.svg' })
  }

  return outputs
}

function defaultAssetsForTypology(typology: ShopCoverTypology): string[] {
  if (typology === 'ticket-déclaratif') return ['cover', 'gallery_1', 'hero_declarative']
  if (typology === 'service-déclaratif') return ['cover', 'gallery_1', 'gallery_2', 'hero_declarative', 'calendar_block_visual']
  return ['cover', 'gallery_1', 'gallery_2']
}

function toPathSegment(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

function toSvgDocument(svgEl: SVGSVGElement): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(svgEl)}\n`
}

async function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function formatLabel(format: ShopCoverFormat): string {
  if (format === 'portrait') return '4:5'
  if (format === 'square') return '1:1'
  return '16:9'
}

function previewWidth(format: ShopCoverFormat): number {
  if (format === 'portrait') return 200
  if (format === 'square') return 200
  return 260
}

export function ShopPlaygroundPage() {
  const initialOffer = SHOP_OFFERS[0]

  const [selectedSlug, setSelectedSlug] = useState(initialOffer?.slug ?? '')
  const [slug, setSlug] = useState(initialOffer?.slug ?? 'template-crm-notion')
  const [title, setTitle] = useState(initialOffer?.title ?? 'Template CRM Starter')
  const [typology, setTypology] = useState<ShopCoverTypology>(initialOffer?.typology ?? 'produit-standard')
  const [preset, setPreset] = useState<ShopCoverPreset>(toPreset(initialOffer?.typology ?? 'produit-standard'))
  const [requiredAssetKeys, setRequiredAssetKeys] = useState<string[]>(
    (initialOffer?.requiredAssets ?? 'cover|gallery_1|gallery_2').split('|').filter(Boolean),
  )
  const [primaryImageDataUri, setPrimaryImageDataUri] = useState<string | undefined>(undefined)
  const [primaryImageName, setPrimaryImageName] = useState<string>('')
  const [variantImageDataUriByVariant, setVariantImageDataUriByVariant] = useState<Partial<Record<ShopCoverVariant, string>>>({})
  const [variantImageNameByVariant, setVariantImageNameByVariant] = useState<Partial<Record<ShopCoverVariant, string>>>({})
  const [status, setStatus] = useState<string>('')

  const svgRefs = useRef<Record<string, SVGSVGElement | null>>({})
  const primaryImageInputRef = useRef<HTMLInputElement | null>(null)
  const variantImageInputRefs = useRef<Partial<Record<ShopCoverVariant, HTMLInputElement | null>>>({})

  const requiredAssets = useMemo(() => requiredAssetKeys.join('|'), [requiredAssetKeys])
  const outputs = useMemo(() => plannedOutputs(requiredAssets), [requiredAssets])

  const specs = useMemo(
    () =>
      outputs.map((output): { output: PlannedOutput; spec: ShopCoverSpec } => {
        const resolvedImageDataUri =
          output.variant === 'cover' || output.variant === 'cover-square'
            ? primaryImageDataUri
            : variantImageDataUriByVariant[output.variant] ?? primaryImageDataUri

        return {
          output,
          spec: {
            slug,
            title,
            typology,
            preset,
            variant: output.variant,
            format: output.format,
            imageDataUri: resolvedImageDataUri,
          },
        }
      }),
    [outputs, slug, title, typology, preset, primaryImageDataUri, variantImageDataUriByVariant],
  )

  const templateNeedsImage = preset === 'template' && !primaryImageDataUri
  const hasWideFormat = outputs.some(output => output.format === 'hero' || output.format === 'calendar')

  function handleSelectOffer(nextSlug: string) {
    setSelectedSlug(nextSlug)
    const offer = SHOP_OFFERS.find(item => item.slug === nextSlug)
    if (!offer) return

    setSlug(offer.slug)
    setTitle(offer.title)
    setTypology(offer.typology)
    setPreset(toPreset(offer.typology))
    setRequiredAssetKeys(offer.requiredAssets.split('|').filter(Boolean))
    setStatus('')
  }

  function handleTypologyChange(nextTypology: ShopCoverTypology) {
    setTypology(nextTypology)
    setPreset(toPreset(nextTypology))
    setRequiredAssetKeys(defaultAssetsForTypology(nextTypology))
    setStatus('Typology appliquée, preset et assets recommandés mis à jour.')
  }

  function toggleRequiredAsset(assetKey: string) {
    setRequiredAssetKeys(prev => {
      const has = prev.includes(assetKey)
      if (has) return prev.filter(key => key !== assetKey)
      return [...prev, assetKey]
    })
  }

  async function onPrimaryImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const dataUri = await fileToDataUri(file)
    setPrimaryImageDataUri(dataUri)
    setPrimaryImageName(file.name)
    setStatus('Image principale chargée (cover + fallback).')
  }

  async function onVariantImageChange(variant: OverrideVariant, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const dataUri = await fileToDataUri(file)
    setVariantImageDataUriByVariant(prev => ({ ...prev, [variant]: dataUri }))
    setVariantImageNameByVariant(prev => ({ ...prev, [variant]: file.name }))
    setStatus(`Image dédiée chargée pour ${OVERRIDE_LABELS[variant]}.`)
  }

  function clearPrimaryImage() {
    setPrimaryImageDataUri(undefined)
    setPrimaryImageName('')
    setStatus('Image principale retirée.')
  }

  function clearVariantImage(variant: OverrideVariant) {
    setVariantImageDataUriByVariant(prev => {
      const next = { ...prev }
      delete next[variant]
      return next
    })
    setVariantImageNameByVariant(prev => {
      const next = { ...prev }
      delete next[variant]
      return next
    })
    setStatus(`Image dédiée retirée pour ${OVERRIDE_LABELS[variant]}.`) 
  }

  async function exportToDirectory() {
    if (templateNeedsImage) {
      setStatus('Le preset template nécessite une image source.')
      return
    }

    const rows = specs
      .map(({ output }) => {
        const refKey = `${output.variant}`
        const svgEl = svgRefs.current[refKey]
        if (!svgEl) return null
        return { outputName: output.outputName, svg: toSvgDocument(svgEl) }
      })
      .filter((row): row is { outputName: string; svg: string } => !!row)

    if (rows.length === 0) {
      setStatus('Aucun SVG disponible pour export.')
      return
    }

    const supportsFsAccess = typeof (window as any).showDirectoryPicker === 'function'
    const typologySlug = toPathSegment(typology)

    if (supportsFsAccess) {
      try {
        const root = await (window as any).showDirectoryPicker()
        const coversDir = await root.getDirectoryHandle('covers', { create: true })
        const shopDir = await coversDir.getDirectoryHandle('shop', { create: true })
        const typologyDir = await shopDir.getDirectoryHandle(typologySlug, { create: true })
        const slugDir = await typologyDir.getDirectoryHandle(slug, { create: true })

        for (const row of rows) {
          const fileHandle = await slugDir.getFileHandle(row.outputName, { create: true })
          const writable = await fileHandle.createWritable()
          await writable.write(row.svg)
          await writable.close()
        }

        setStatus(`Export terminé: covers/shop/${typologySlug}/${slug}/ (${rows.length} fichiers).`)
        return
      } catch {
        setStatus('Export dossier annulé. Fallback téléchargement navigateur...')
      }
    }

    for (const row of rows) {
      const blob = new Blob([row.svg], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${typologySlug}-${slug}-${row.outputName}`
      a.click()
      URL.revokeObjectURL(url)
    }

    setStatus(`Téléchargement lancé (${rows.length} fichiers).`)
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-b from-fuchsia-50 via-violet-50 to-white">
      <PlaygroundNavbar
        mode="shop"
        demoHref="/shop-playground"
        exportLabel="Exporter assets"
        onExport={() => {
          void exportToDirectory()
        }}
      />

      <div className="flex h-[calc(100vh-85px)] gap-6 p-6 pt-4">
        <aside
          className="w-[360px] shrink-0 overflow-auto pb-6"
          style={{
            padding: 24,
            background: 'white',
            borderRadius: 20,
            border: '1px solid #f3e8ff',
            boxShadow: '0 1px 3px rgba(88, 28, 135, 0.08)',
          }}
        >
          <p style={{ fontSize: 10, fontWeight: 600, color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 4px 0' }}>
            Générateur
          </p>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#3b0764', margin: 0 }}>Paramètres shop</h2>
          <div style={{ height: 1, background: '#f3e8ff', margin: '18px 0 18px 0' }} />

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Offre (11)
            </label>
            <select
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={selectedSlug}
              onChange={event => handleSelectOffer(event.target.value)}
            >
              {SHOP_OFFERS.map(offer => (
                <option key={offer.slug} value={offer.slug}>
                  {offer.slug} ({offer.visibilityPriority})
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Slug</label>
            <input
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={slug}
              onChange={e => setSlug(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Titre</label>
            <input
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Typology</label>
              <select
                style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
                value={typology}
                onChange={event => handleTypologyChange(event.target.value as ShopCoverTypology)}
              >
                {TYPOLOGIES.map(value => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Preset</label>
              <select
                style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
                value={preset}
                onChange={event => setPreset(event.target.value as ShopCoverPreset)}
              >
                {PRESETS.map(value => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p style={{ marginBottom: 16, fontSize: 12, color: '#7c3aed' }}>
            Typology applique un preset recommandé et des assets standards. Tu peux ensuite ajuster manuellement.
          </p>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Required assets</label>
            <div style={{ display: 'grid', gap: 8, padding: 12, borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff' }}>
              {ASSET_OPTIONS.map(asset => (
                <label key={asset.key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#4c1d95' }}>
                  <input
                    type="checkbox"
                    checked={requiredAssetKeys.includes(asset.key)}
                    onChange={() => toggleRequiredAsset(asset.key)}
                  />
                  <span>{asset.label}</span>
                </label>
              ))}
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: '#7c3aed' }}>
              Les variantes preview/export suivent ces cases, pas besoin d'éditer une chaîne technique.
            </p>
          </div>

          <div style={{ marginBottom: 12, padding: 12, borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff' }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Image principale (optionnelle sauf template)
            </label>

            <input
              ref={primaryImageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={event => void onPrimaryImageChange(event)}
              style={{ display: 'none' }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => primaryImageInputRef.current?.click()}
                style={{
                  border: '1px solid #ddd6fe',
                  background: 'white',
                  borderRadius: 10,
                  padding: '8px 12px',
                  color: '#5b21b6',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {primaryImageDataUri ? 'Remplacer l’image principale' : 'Choisir une image principale'}
              </button>

              {primaryImageDataUri && (
                <button
                  type="button"
                  onClick={clearPrimaryImage}
                  style={{
                    border: '1px solid #f5d0fe',
                    background: '#fff1ff',
                    borderRadius: 10,
                    padding: '8px 12px',
                    color: '#a21caf',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Retirer
                </button>
              )}
            </div>

            <div style={{ marginTop: 8, fontSize: 12 }}>
              <span style={{ color: '#6d28d9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                {primaryImageName || 'Aucune image principale sélectionnée'}
              </span>
            </div>

            <p style={{ marginTop: 8, fontSize: 12, color: '#7c3aed' }}>
              Utilisée pour cover + cover-square, et comme fallback pour les autres assets.
            </p>
          </div>

          <div style={{ marginBottom: 12, padding: 12, borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff' }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Images dédiées (optionnelles)
            </label>

            <div style={{ display: 'grid', gap: 10 }}>
              {OVERRIDE_VARIANTS.map(variant => {
                const fileName = variantImageNameByVariant[variant]
                const hasImage = Boolean(variantImageDataUriByVariant[variant])

                return (
                  <div key={variant} style={{ border: '1px solid #ede9fe', borderRadius: 10, background: 'white', padding: 10 }}>
                    <div style={{ marginBottom: 8, fontSize: 12, color: '#5b21b6', fontWeight: 600 }}>
                      {OVERRIDE_LABELS[variant]}
                    </div>

                    <input
                      ref={node => {
                        variantImageInputRefs.current[variant] = node
                      }}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={event => void onVariantImageChange(variant, event)}
                      style={{ display: 'none' }}
                    />

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => variantImageInputRefs.current[variant]?.click()}
                        style={{
                          border: '1px solid #ddd6fe',
                          background: '#faf5ff',
                          borderRadius: 10,
                          padding: '6px 10px',
                          color: '#5b21b6',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {hasImage ? 'Remplacer' : 'Choisir'}
                      </button>

                      {hasImage && (
                        <button
                          type="button"
                          onClick={() => clearVariantImage(variant)}
                          style={{
                            border: '1px solid #f5d0fe',
                            background: '#fff1ff',
                            borderRadius: 10,
                            padding: '6px 10px',
                            color: '#a21caf',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Retirer
                        </button>
                      )}
                    </div>

                    <div style={{ marginTop: 6, fontSize: 12, color: '#7c3aed', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {fileName || 'Fallback image principale'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {templateNeedsImage && (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700" style={{ marginBottom: 12 }}>
              Le preset <strong>template</strong> nécessite une image source.
            </p>
          )}

          {status && <p className="rounded-lg border border-fuchsia-100 bg-fuchsia-50 px-3 py-2 text-xs text-fuchsia-700">{status}</p>}
        </aside>

        <main className="min-w-0 flex-1 space-y-4 overflow-auto pr-1 pb-6">
          <div className="rounded-xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
            <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-violet-500">Contexte actif</div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-violet-100 px-3 py-1 font-semibold text-violet-700">{typology}</span>
            <span className="rounded-full bg-purple-100 px-3 py-1 font-semibold text-purple-700">preset: {preset}</span>
            <span className="rounded-full bg-indigo-100 px-3 py-1 font-semibold text-indigo-700">{outputs.length} variants</span>
            <span className={`rounded-full px-3 py-1 font-semibold ${hasWideFormat ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-600'}`}>
              {hasWideFormat ? 'assets 16:9 actifs' : 'assets 16:9 inactifs'}
            </span>
            <span className="rounded-full bg-rose-100 px-3 py-1 font-semibold text-rose-700">slug: {slug}</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {specs.map(({ output, spec }) => (
              <section key={output.outputName} className="rounded-xl border border-violet-100 bg-white p-3 shadow-sm">
                <header className="mb-2 flex items-center justify-between text-xs text-violet-700">
                  <strong>{output.outputName}</strong>
                  <span>{formatLabel(output.format)}</span>
                </header>

                <div className="overflow-auto rounded-lg border border-violet-100 bg-gradient-to-b from-violet-50 via-white to-white p-3">
                  <div style={{ width: previewWidth(output.format) }}>
                    <ShopCoverSVG
                      spec={spec}
                      svgRef={node => {
                        svgRefs.current[output.variant] = node
                      }}
                      style={{ width: '100%', height: 'auto' }}
                    />
                  </div>
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
