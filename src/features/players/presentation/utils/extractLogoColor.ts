/**
 * Extrae el color dominante (no blanco/negro) de una imagen de logo.
 * Retorna un color hex válido; si falla (CORS o sin logo), retorna el rojo por defecto.
 */
export async function extractLogoColor(logoUrl?: string | null, fallback = '#e50916'): Promise<string> {
  if (!logoUrl) return fallback

  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(fallback)
          return
        }

        const size = 40
        canvas.width = size
        canvas.height = size
        ctx.drawImage(img, 0, 0, size, size)

        const { data } = ctx.getImageData(0, 0, size, size)
        const buckets: Record<string, { count: number; r: number; g: number; b: number }> = {}

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          if (a < 128) continue
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          // Ignorar grises/blancos/negros muy neutros
          if (max - min < 30 || max < 40 || min > 220) continue

          const key = `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`
          if (!buckets[key]) {
            buckets[key] = { count: 0, r: 0, g: 0, b: 0 }
          }
          buckets[key].count += 1
          buckets[key].r += r
          buckets[key].g += g
          buckets[key].b += b
        }

        const best = Object.values(buckets).sort((a, b) => b.count - a.count)[0]
        if (!best) {
          resolve(fallback)
          return
        }

        const r = Math.round(best.r / best.count)
        const g = Math.round(best.g / best.count)
        const b = Math.round(best.b / best.count)
        const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
        resolve(hex)
      } catch {
        resolve(fallback)
      }
    }

    img.onerror = () => resolve(fallback)
    img.src = logoUrl
  })
}
