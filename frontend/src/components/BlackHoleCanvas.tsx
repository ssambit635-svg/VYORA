import { useEffect, useRef } from 'react'

interface Star {
  x: number
  y: number
  radius: number
  alpha: number
  phase: number
}

interface DiskFilament {
  angle: number
  radius: number
  length: number
  width: number
  speed: number
  warmth: number
  alpha: number
}

function makeRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function createStars(width: number, height: number): Star[] {
  const random = makeRandom(80621)
  const count = Math.round(Math.min(420, Math.max(170, width * height / 2500)))
  return Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * height,
    radius: .35 + random() * 1.15,
    alpha: .16 + random() * .56,
    phase: random() * Math.PI * 2,
  }))
}

function createFilaments(): DiskFilament[] {
  const random = makeRandom(41027)
  return Array.from({ length: 240 }, () => ({
    angle: random() * Math.PI * 2,
    radius: .205 + random() * .345,
    length: .035 + random() * .21,
    width: .35 + random() * 1.65,
    speed: (.035 + random() * .09) / (.7 + random()),
    warmth: random(),
    alpha: .12 + random() * .6,
  }))
}

function drawLensedStars(ctx: CanvasRenderingContext2D, stars: Star[], width: number, height: number, cx: number, cy: number, time: number) {
  const mass = height * height * .075
  for (const star of stars) {
    const dx = star.x - cx
    const dy = star.y - cy
    const distanceSquared = dx * dx + dy * dy
    const distance = Math.sqrt(distanceSquared)
    const deflection = Math.min(height * .12, mass / (distanceSquared + height * 1.4))
    const warpedX = star.x + dx / Math.max(distance, 1) * deflection
    const warpedY = star.y + dy / Math.max(distance, 1) * deflection
    const twinkle = .76 + .24 * Math.sin(time * .7 + star.phase)
    const alpha = star.alpha * twinkle
    const tint = star.phase > 4.7 ? '198,218,255' : '255,235,209'

    ctx.fillStyle = `rgba(${tint},${alpha})`
    ctx.beginPath()
    ctx.arc(warpedX, warpedY, star.radius, 0, Math.PI * 2)
    ctx.fill()
    if (star.radius > 1.05) {
      ctx.save()
      ctx.globalAlpha = alpha * .32
      ctx.shadowColor = `rgba(${tint},.8)`
      ctx.shadowBlur = 8
      ctx.fill()
      ctx.restore()
    }

    if (distance > height * .16 && distance < height * .46) {
      const imageRadius = height * (.176 + (distance / height - .16) * .12)
      const imageAngle = Math.atan2(dy, dx) + Math.PI + (dx / Math.max(width, 1)) * .13
      const imageX = cx + Math.cos(imageAngle) * imageRadius
      const imageY = cy + Math.sin(imageAngle) * imageRadius * .34
      ctx.fillStyle = `rgba(${tint},${alpha * .38})`
      ctx.beginPath()
      ctx.arc(imageX, imageY, Math.max(.45, star.radius * .72), 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function drawDisk(ctx: CanvasRenderingContext2D, cx: number, cy: number, height: number, time: number, filaments: DiskFilament[]) {
  const inner = height * .205
  const outer = height * .55
  const flatten = .285

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.shadowColor = 'rgba(239,139,73,.7)'
  ctx.shadowBlur = height * .075
  ctx.strokeStyle = 'rgba(255,159,82,.2)'
  ctx.lineWidth = height * .13
  ctx.beginPath()
  ctx.ellipse(cx, cy, outer * .78, outer * flatten * .78, -.025, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  const hot = ctx.createLinearGradient(cx - outer, cy, cx + outer, cy)
  hot.addColorStop(0, 'rgba(80,145,224,.08)')
  hot.addColorStop(.16, 'rgba(255,135,61,.58)')
  hot.addColorStop(.39, 'rgba(255,203,142,.76)')
  hot.addColorStop(.51, 'rgba(255,248,221,.95)')
  hot.addColorStop(.64, 'rgba(255,183,104,.72)')
  hot.addColorStop(.84, 'rgba(234,103,48,.47)')
  hot.addColorStop(1, 'rgba(74,143,226,.1)')

  for (const back of [true, false]) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, back ? 0 : cy, ctx.canvas.clientWidth, cy)
    ctx.clip()

    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = hot
    ctx.lineWidth = height * .045
    ctx.shadowColor = 'rgba(255,165,85,.75)'
    ctx.shadowBlur = height * .045
    ctx.beginPath()
    ctx.ellipse(cx, cy, outer * .82, outer * flatten * .82, -.025, 0, Math.PI * 2)
    ctx.stroke()

    ctx.lineWidth = height * .018
    ctx.shadowBlur = height * .022
    ctx.strokeStyle = 'rgba(255,224,184,.56)'
    ctx.beginPath()
    ctx.ellipse(cx, cy, inner * 1.2, inner * flatten * 1.2, -.025, 0, Math.PI * 2)
    ctx.stroke()

    for (const filament of filaments) {
      const rx = height * filament.radius
      const ry = rx * flatten
      const spin = filament.angle + time * filament.speed * (filament.radius < .34 ? 1.35 : .82)
      const end = spin + filament.length
      const doppler = .42 + .58 * Math.max(0, Math.cos(spin - .32))
      const orange = Math.round(138 + 112 * filament.warmth)
      const blue = Math.round(178 + 65 * (1 - filament.warmth))
      const color = filament.warmth > .82
        ? `rgba(198,220,${blue},${filament.alpha * doppler * .72})`
        : `rgba(255,${orange},${Math.round(65 + 80 * filament.warmth)},${filament.alpha * doppler})`
      ctx.strokeStyle = color
      ctx.lineWidth = filament.width * (1.3 - filament.radius)
      ctx.lineCap = 'round'
      ctx.shadowColor = color
      ctx.shadowBlur = filament.width > 1.35 ? 4 : 1
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, -.025, spin, end)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawHorizon(ctx: CanvasRenderingContext2D, cx: number, cy: number, height: number, time: number) {
  const radius = height * .156

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.shadowColor = 'rgba(255,212,160,.95)'
  ctx.shadowBlur = height * .045
  ctx.strokeStyle = 'rgba(255,219,177,.72)'
  ctx.lineWidth = Math.max(1.2, height * .004)
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 1.085, 0, Math.PI * 2)
  ctx.stroke()

  const photonGradient = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius)
  photonGradient.addColorStop(0, 'rgba(148,196,255,.24)')
  photonGradient.addColorStop(.26, 'rgba(255,235,207,.9)')
  photonGradient.addColorStop(.5, 'rgba(255,255,249,.96)')
  photonGradient.addColorStop(.72, 'rgba(255,176,93,.82)')
  photonGradient.addColorStop(1, 'rgba(131,183,255,.28)')
  ctx.shadowBlur = height * .026
  ctx.strokeStyle = photonGradient
  ctx.lineWidth = Math.max(1, height * .0024)
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 1.025, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.shadowBlur = height * .027
  ctx.shadowColor = 'rgba(255,231,195,.88)'
  ctx.strokeStyle = 'rgba(255,245,222,.58)'
  ctx.lineWidth = Math.max(1, height * .003)
  ctx.beginPath()
  ctx.ellipse(cx, cy - height * .012, radius * 1.04, radius * .35, 0, Math.PI * 1.04, Math.PI * 1.96)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,174,100,.38)'
  ctx.beginPath()
  ctx.ellipse(cx, cy + height * .018, radius * 1.1, radius * .42, 0, .04, Math.PI - .04)
  ctx.stroke()
  ctx.restore()

  const black = ctx.createRadialGradient(cx - radius * .35, cy - radius * .43, radius * .04, cx, cy, radius * 1.04)
  black.addColorStop(0, '#030407')
  black.addColorStop(.78, '#000103')
  black.addColorStop(.95, '#010204')
  black.addColorStop(1, '#111013')
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.96)'
  ctx.shadowBlur = height * .035
  ctx.fillStyle = black
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const slowPulse = .82 + .18 * Math.sin(time * .36)
  ctx.save()
  ctx.globalAlpha = .32 * slowPulse
  ctx.globalCompositeOperation = 'lighter'
  const flare = ctx.createLinearGradient(cx - radius * 2.1, cy, cx + radius * 2.1, cy)
  flare.addColorStop(0, 'rgba(114,171,255,0)')
  flare.addColorStop(.34, 'rgba(114,171,255,.08)')
  flare.addColorStop(.49, 'rgba(255,247,224,.8)')
  flare.addColorStop(.53, 'rgba(255,214,166,.72)')
  flare.addColorStop(.7, 'rgba(255,127,63,.1)')
  flare.addColorStop(1, 'rgba(255,127,63,0)')
  ctx.fillStyle = flare
  ctx.fillRect(cx - radius * 2.1, cy - .8, radius * 4.2, 1.6)
  ctx.restore()
}

function drawFrame(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, stars: Star[], filaments: DiskFilament[]) {
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#030408'
  ctx.fillRect(0, 0, width, height)

  const cx = width * .5 + Math.sin(time * .09) * height * .008
  const cy = height * .46
  const atmosphere = ctx.createRadialGradient(cx, cy, height * .04, cx, cy, height * .72)
  atmosphere.addColorStop(0, 'rgba(34,30,34,.2)')
  atmosphere.addColorStop(.42, 'rgba(15,20,30,.11)')
  atmosphere.addColorStop(1, 'rgba(1,2,5,0)')
  ctx.fillStyle = atmosphere
  ctx.fillRect(0, 0, width, height)

  drawLensedStars(ctx, stars, width, height, cx, cy, time)
  drawDisk(ctx, cx, cy, height, time, filaments)
  drawHorizon(ctx, cx, cy, height, time)

  const haze = ctx.createLinearGradient(0, height * .62, 0, height)
  haze.addColorStop(0, 'rgba(3,4,8,0)')
  haze.addColorStop(1, 'rgba(3,4,8,.86)')
  ctx.fillStyle = haze
  ctx.fillRect(0, height * .62, width, height * .38)
}

export function BlackHoleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let stars: Star[] = []
    let filaments = createFilaments()
    let visible = false
    let frame = 0
    let lastFrame = 0
    let elapsed = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(1.75, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = createStars(width, height)
      if (visible && reducedMotion.matches) drawFrame(ctx, width, height, 0, stars, filaments)
    }

    const render = (now: number) => {
      frame = 0
      if (!visible) return
      if (!reducedMotion.matches && now - lastFrame >= 1000 / 28) {
        elapsed = now * .001
        lastFrame = now
        drawFrame(ctx, width, height, elapsed, stars, filaments)
      }
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(render)
    }

    const start = () => {
      if (frame) window.cancelAnimationFrame(frame)
      if (reducedMotion.matches) {
        drawFrame(ctx, width, height, 0, stars, filaments)
      } else {
        lastFrame = 0
        frame = window.requestAnimationFrame(render)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else if (frame) { window.cancelAnimationFrame(frame); frame = 0 }
    }, { rootMargin: '100px' })
    observer.observe(canvas)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas className="blackhole-scene-canvas" ref={canvasRef} aria-label="A black hole lensing starlight around its glowing accretion disk" role="img" />
}
