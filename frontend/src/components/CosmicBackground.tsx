import { useEffect, useRef } from 'react'

interface Star {
  x: number
  y: number
  radius: number
  phase: number
  speed: number
  brightness: number
}

interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  length: number
  age: number
  lifetime: number
}

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min)

function createStars(width: number, height: number): Star[] {
  const amount = Math.min(280, Math.max(90, Math.floor(width * height * 0.00015)))
  return Array.from({ length: amount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: randomBetween(.35, 1.2),
    phase: Math.random() * Math.PI * 2,
    speed: randomBetween(.45, 1.2),
    brightness: randomBetween(.22, .68),
  }))
}

function createMeteor(width: number, height: number): Meteor {
  const side = Math.floor(Math.random() * 4)
  const angle = side === 0 ? randomBetween(32, 62)
    : side === 1 ? randomBetween(120, 155)
      : side === 2 ? randomBetween(210, 242)
        : randomBetween(300, 332)
  const radians = angle * Math.PI / 180
  const speed = randomBetween(420, 720)
  return {
    x: side === 0 || side === 2 ? randomBetween(0, width) : side === 1 ? width + 12 : -12,
    y: side === 1 || side === 3 ? randomBetween(0, height) : side === 0 ? -12 : height + 12,
    vx: Math.cos(radians) * speed,
    vy: Math.sin(radians) * speed,
    length: randomBetween(80, 150),
    age: 0,
    lifetime: randomBetween(850, 1450),
  }
}

export function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 1
    let height = 1
    let stars: Star[] = []
    let meteor: Meteor | null = null
    let nextMeteorAt = 0
    let lastTime = 0
    let frameId = 0
    let visible = document.visibilityState === 'visible'

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = createStars(width, height)
      drawStars(0)
    }

    const drawStars = (time: number) => {
      ctx.clearRect(0, 0, width, height)
      for (const star of stars) {
        const shimmer = motionPreference.matches ? 1 : .76 + .24 * Math.sin(time * .001 * star.speed + star.phase)
        ctx.fillStyle = `rgba(224, 232, 246, ${star.brightness * shimmer})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawMeteor = (now: number, delta: number) => {
      if (motionPreference.matches) return
      if (!meteor && now >= nextMeteorAt) {
        meteor = createMeteor(width, height)
        nextMeteorAt = now + randomBetween(2200, 5200)
      }
      if (!meteor) return

      meteor.x += meteor.vx * delta
      meteor.y += meteor.vy * delta
      meteor.age += delta * 1000
      const progress = meteor.age / meteor.lifetime
      if (progress >= 1 || meteor.x < -180 || meteor.x > width + 180 || meteor.y < -180 || meteor.y > height + 180) {
        meteor = null
        return
      }

      const alpha = Math.min(1, progress * 5, (1 - progress) * 5) * .72
      const unit = Math.hypot(meteor.vx, meteor.vy) || 1
      const tailX = meteor.x - meteor.vx / unit * meteor.length
      const tailY = meteor.y - meteor.vy / unit * meteor.length
      const trail = ctx.createLinearGradient(tailX, tailY, meteor.x, meteor.y)
      trail.addColorStop(0, 'rgba(177, 207, 255, 0)')
      trail.addColorStop(.72, `rgba(177, 207, 255, ${alpha * .34})`)
      trail.addColorStop(1, `rgba(245, 248, 255, ${alpha})`)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = trail
      ctx.lineWidth = 1.4
      ctx.shadowColor = 'rgba(196, 219, 255, .7)'
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.moveTo(tailX, tailY)
      ctx.lineTo(meteor.x, meteor.y)
      ctx.stroke()
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
      ctx.beginPath()
      ctx.arc(meteor.x, meteor.y, 1.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const render = (now: number) => {
      frameId = 0
      if (!visible) return
      const delta = lastTime ? Math.min((now - lastTime) / 1000, .05) : 0
      lastTime = now
      drawStars(now)
      drawMeteor(now, delta)
      if (!motionPreference.matches) frameId = window.requestAnimationFrame(render)
    }

    const start = () => {
      if (!visible || frameId) return
      lastTime = 0
      if (motionPreference.matches) {
        drawStars(0)
        return
      }
      frameId = window.requestAnimationFrame(render)
    }

    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      frameId = 0
      lastTime = 0
    }

    const onVisibilityChange = () => {
      visible = document.visibilityState === 'visible'
      if (visible) start()
      else stop()
    }

    const onMotionPreferenceChange = () => {
      meteor = null
      if (motionPreference.matches) drawStars(0)
      else start()
    }

    resize()
    start()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    motionPreference.addEventListener('change', onMotionPreferenceChange)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      motionPreference.removeEventListener('change', onMotionPreferenceChange)
    }
  }, [])

  return <canvas ref={canvasRef} className="cosmic-background" aria-hidden="true" />
}
