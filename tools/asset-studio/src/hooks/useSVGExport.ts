import { useCallback, useRef } from 'react'

// Convertit une URL (relative ou absolue) en data URI base64
async function toDataURI(url: string): Promise<string> {
  const res = await fetch(url)
  const blob = await res.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.readAsDataURL(blob)
  })
}

// Remplace tous les href d'images dans le SVG par leur version base64
async function inlineImages(svgEl: SVGSVGElement): Promise<string> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement

  const images = clone.querySelectorAll('image')
  await Promise.all(
    Array.from(images).map(async (img) => {
      const href = img.getAttribute('href') || img.getAttribute('xlink:href')
      if (!href || href.startsWith('data:')) return
      try {
        const dataURI = await toDataURI(href)
        img.setAttribute('href', dataURI)
        img.removeAttribute('xlink:href')
      } catch {
        // image non accessible, on laisse vide
      }
    })
  )

  return new XMLSerializer().serializeToString(clone)
}

export function useSVGExport() {
  const svgRef = useRef<SVGSVGElement>(null)

  const exportPNG = useCallback(async (filename = 'event-cover.png') => {
    const svg = svgRef.current
    if (!svg) return

    // Inline toutes les images en base64 avant sérialisation
    const svgStr = await inlineImages(svg)
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const vb = svg.viewBox?.baseVal
      const width = vb?.width && vb.width > 0 ? Math.round(vb.width) : 1200
      const height = vb?.height && vb.height > 0 ? Math.round(vb.height) : 630
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)

      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = filename
        a.click()
        URL.revokeObjectURL(a.href)
      }, 'image/png')
    }
    img.src = url
  }, [])

  return { svgRef, exportPNG }
}
