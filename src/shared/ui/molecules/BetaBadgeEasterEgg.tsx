import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface BetaBadgeEasterEggProps {
  isCollapsed?: boolean
}

type Rocket = {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  color: string
  trail: Array<{ x: number; y: number }>
}

type Spark = {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  alpha: number
  decay: number
  size: number
  prevX: number
  prevY: number
}

type Drone = {
  x: number
  y: number
  sx: number
  sy: number
  ex: number
  ey: number
  tx: number
  ty: number
  color: string
  phase: number
  enterDelay: number
  exitDelay: number
  arc: number
  size: number
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInCubic = (t: number) => t * t * t

export const BetaBadgeEasterEgg: React.FC<BetaBadgeEasterEggProps> = ({ isCollapsed = false }) => {
  const [clicks, setClicks] = useState(0)
  const [isCelebrating, setIsCelebrating] = useState(false)
  const resetTimerRef = useRef<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!isCelebrating || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = Math.min(window.innerWidth, 1280)
    const height = 400
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const rockets: Rocket[] = []
    const sparks: Spark[] = []
    const drones: Drone[] = []

    // Muestrear "SOYEZ LE PREMIER" centrado en el sidebar
    const centerX = isCollapsed ? 105 : 125
    const off = document.createElement('canvas')
    off.width = width
    off.height = 120
    const offCtx = off.getContext('2d')
    if (offCtx) {
      offCtx.fillStyle = '#FFFFFF'
      offCtx.textAlign = 'center'
      offCtx.textBaseline = 'middle'
      offCtx.font = '900 32px "Barlow Condensed", "Arial Black", sans-serif'
      offCtx.fillText('SOYEZ LE', centerX, 34)
      offCtx.font = '900 38px "Barlow Condensed", "Arial Black", sans-serif'
      offCtx.fillText('PREMIER', centerX, 74)

      const img = offCtx.getImageData(0, 0, width, 120).data
      const gap = 2
      for (let y = 0; y < 120; y += gap) {
        for (let x = 0; x < width; x += gap) {
          const alpha = img[(y * width + x) * 4 + 3]
          if (alpha > 110) {
            const targetY = 188 + y
            const entryX = -30 - Math.random() * 110
            const exitX = -40 - Math.random() * 110
            const entryY = targetY + (Math.random() - 0.5) * 140
            const exitY = targetY + (Math.random() - 0.5) * 140
            drones.push({
              x: entryX,
              y: entryY,
              sx: entryX,
              sy: entryY,
              ex: exitX,
              ey: exitY,
              tx: x,
              ty: targetY,
              color: y < 52 ? '#E2E8F0' : '#38BDF8',
              phase: Math.random() * Math.PI * 2,
              enterDelay: Math.random() * 650,
              exitDelay: Math.random() * 550,
              arc: (Math.random() - 0.5) * 44,
              size: 1.05 + Math.random() * 0.25,
            })
          }
        }
      }
    }

    const specs = [
      { delay: 0, x: 115, targetY: 165, color: '#38BDF8' },
      { delay: 650, x: 195, targetY: 115, color: '#c7ff00' },
      { delay: 1350, x: 95, targetY: 135, color: '#FBBF24' },
      { delay: 2050, x: 235, targetY: 155, color: '#FB7185' },
    ]

    const launchRocket = (startX: number, targetY: number, color: string) => {
      rockets.push({
        x: startX,
        y: height - 18,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -7.8 - Math.random() * 1.4,
        targetY,
        color,
        trail: [],
      })
    }

    const explode = (r: Rocket) => {
      const count = 64
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14
        const speed = 1.6 + Math.random() * 3.8
        sparks.push({
          x: r.x,
          y: r.y,
          prevX: r.x,
          prevY: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 5 === 0 ? '#FFFFFF' : r.color,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.014,
          size: 1.2 + Math.random() * 1.2,
        })
      }
    }

    const timers: number[] = specs.map((s) =>
      window.setTimeout(() => launchRocket(s.x, s.targetY, s.color), s.delay)
    )
    // Los fuegos artificiales duran ~4s; los drones 6.5s para apreciar entrada y salida
    timers.push(window.setTimeout(() => setIsCelebrating(false), 6500))

    let rafId = 0
    const startTime = performance.now()
    const render = (now: number) => {
      const elapsed = now - startTime
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)'
      ctx.fillRect(0, 0, width, height)

      // Drones con blending normal para no confundirse con los fuegos artificiales
      ctx.globalCompositeOperation = 'source-over'
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i]
        const enterDuration = 1250
        const exitStart = 5000 + d.exitDelay
        const exitDuration = 1000

        let px = d.tx
        let py = d.ty
        let tilt = 0
        let alpha = 0.92

        if (elapsed < d.enterDelay) {
          continue
        } else if (elapsed < d.enterDelay + enterDuration) {
          const t = (elapsed - d.enterDelay) / enterDuration
          const e = easeOutCubic(t)
          px = d.sx + (d.tx - d.sx) * e
          py = d.sy + (d.ty - d.sy) * e + Math.sin(t * Math.PI) * d.arc
          tilt = (d.tx > d.sx ? 1 : -1) * (1 - e) * 0.35
          alpha = Math.min(0.92, t * 2.2)
        } else if (elapsed > exitStart) {
          const t = Math.min(1, (elapsed - exitStart) / exitDuration)
          const e = easeInCubic(t)
          px = d.tx + (d.ex - d.tx) * e
          py = d.ty + (d.ey - d.ty) * e + Math.sin(t * Math.PI) * -d.arc * 0.7
          tilt = (d.ex > d.tx ? 1 : -1) * e * 0.35
          alpha = Math.max(0, 0.92 * (1 - Math.max(0, (t - 0.65) / 0.35)))
          if (t >= 1) continue
        } else {
          px = d.tx + Math.sin(elapsed * 0.0045 + d.phase) * 0.45
          py = d.ty + Math.cos(elapsed * 0.004 + d.phase) * 0.45
        }

        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(tilt)
        ctx.globalAlpha = alpha
        ctx.fillStyle = d.color
        ctx.beginPath()
        ctx.arc(0, 0, d.size, 0, Math.PI * 2)
        ctx.fill()

        if (Math.sin(elapsed * 0.05 + d.phase * 3) > 0.1) {
          ctx.fillStyle = 'rgba(186, 230, 253, 0.7)'
          ctx.fillRect(-d.size * 2.0, -0.4, d.size * 1.15, 0.75)
          ctx.fillRect(d.size * 0.85, -0.4, d.size * 1.15, 0.75)
        }
        ctx.restore()
      }

      // Fuegos artificiales
      ctx.globalCompositeOperation = 'lighter'

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 8) r.trail.shift()

        r.x += r.vx
        r.y += r.vy
        r.vy += 0.11

        if (r.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(r.trail[0].x, r.trail[0].y)
          for (const pt of r.trail) ctx.lineTo(pt.x, pt.y)
          ctx.strokeStyle = 'rgba(255, 240, 200, 0.55)'
          ctx.lineWidth = 1.6
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = '#FFFFFF'
        ctx.fill()

        if (r.vy >= -0.6 || r.y <= r.targetY) {
          explode(r)
          rockets.splice(i, 1)
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.prevX = p.x
        p.prevY = p.y
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.96
        p.vy *= 0.96
        p.vy += 0.055
        p.alpha -= p.decay

        if (p.alpha <= 0) {
          sparks.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, p.alpha)
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.size
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(p.prevX, p.prevY)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()

        if (p.alpha > 0.35 && Math.random() > 0.45) {
          ctx.fillStyle = '#FFFFFF'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      window.cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [isCelebrating, isCollapsed])

  const handleClick = () => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current)
    }

    const next = clicks + 1
    if (next >= 4) {
      setClicks(0)
      setIsCelebrating(true)
      return
    }

    setClicks(next)
    resetTimerRef.current = window.setTimeout(() => setClicks(0), 2000)
  }

  return (
    <div className="relative pt-3 mt-auto border-t border-[#162232]/80 flex justify-center">
      {isCelebrating &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed bottom-0 left-0 w-screen h-[400px] z-[100]"
          />,
          document.body
        )}
      <button
        type="button"
        onClick={handleClick}
        className={`relative group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1722]/90 border transition-colors cursor-pointer select-none ${
          isCelebrating
            ? 'border-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.35)]'
            : 'border-[#21354A] hover:border-[#38BDF8]/50'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse shrink-0" />
        {!isCollapsed && (
          <span
            className={`text-[10px] font-mono font-bold uppercase tracking-widest transition-colors ${
              isCelebrating ? 'text-[#38BDF8]' : 'text-gray-300 group-hover:text-[#38BDF8]'
            }`}
          >
            Beta
          </span>
        )}
      </button>
    </div>
  )
}

export default BetaBadgeEasterEgg
