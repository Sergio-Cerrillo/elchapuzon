'use client'

import { useEffect, useRef } from 'react'

type Drop = { x: number; y: number; speed: number }
type Ripple = { x: number; radius: number; opacity: number }
type Splash = { x: number; y: number; vx: number; vy: number; radius: number }

export function WaterSurface() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    const hero = canvas?.parentElement
    if (!canvas || !context || !hero) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let surface = 0
    let time = 0
    let previousTime = 0
    let frameId = 0
    let visible = true
    let drops: Drop[] = []
    let ripples: Ripple[] = []
    let splashes: Splash[] = []

    function wave(x: number) {
      return surface + Math.sin(x * .009 + time * 1.1) * 4 + Math.sin(x * .023 - time * 1.6) * 2.2
        + ripples.reduce((offset, ripple) => {
          const distance = Math.abs(x - ripple.x) - ripple.radius
          return offset + (Math.abs(distance) < 30 ? Math.cos(distance / 30 * Math.PI) * 3 * ripple.opacity : 0)
        }, 0)
    }

    function draw(delta: number) {
      if (!context || !width || !height) return
      const step = delta * 60
      time += delta
      surface = height - Math.max(110, Math.min(height * .2, 180)) - Math.min(Math.max(0, scrollY), height) * .75
      context.clearRect(0, 0, width, height)
      const water = context.createLinearGradient(0, surface, 0, height)
      water.addColorStop(0, '#355f72')
      water.addColorStop(1, '#2a3d4b')

      context.beginPath()
      context.moveTo(0, wave(0))
      for (let x = 8; x < width; x += 8) context.lineTo(x, wave(x))
      context.lineTo(width, wave(width))
      context.strokeStyle = 'rgba(255,255,255,.4)'
      context.lineWidth = 1.5
      context.stroke()
      context.lineTo(width, height)
      context.lineTo(0, height)
      context.closePath()
      context.fillStyle = water
      context.fill()

      const rays = context.createLinearGradient(0, surface, 0, height)
      rays.addColorStop(0, 'rgba(200,245,240,.10)')
      rays.addColorStop(1, 'rgba(200,245,240,0)')
      context.fillStyle = rays
      for (let i = 0; i < 6; i++) {
        const x = width * (.08 + i * .17) + Math.sin(time * .4 + i * 1.7) * 30
        const beamWidth = 40 + (i % 3) * 28
        const drift = (height - surface) * .18
        context.beginPath()
        context.moveTo(x, surface + 2)
        context.lineTo(x + beamWidth, surface + 2)
        context.lineTo(x + beamWidth * 1.8 + drift, height)
        context.lineTo(x + beamWidth * .4 + drift, height)
        context.closePath()
        context.fill()
      }

      for (let i = 0; i < 5; i++) {
        const y = surface + 24 + i * 22
        context.beginPath()
        context.moveTo(0, y + Math.sin(time * (.8 + i * .2) + i) * 2)
        for (let x = 12; x < width + 12; x += 12) {
          context.lineTo(x, y + Math.sin(x * .012 + time * (.8 + i * .2) + i) * 2)
        }
        context.strokeStyle = `rgba(255,255,255,${.07 - i * .012})`
        context.lineWidth = 1
        context.stroke()
      }

      ripples = ripples.filter((ripple) => {
        ripple.radius += 1.6 * step
        ripple.opacity *= .982 ** step
        if (ripple.opacity <= .02) return false
        context.beginPath()
        context.ellipse(ripple.x, surface + 6, ripple.radius, ripple.radius * .16, 0, 0, Math.PI * 2)
        context.strokeStyle = `rgba(190,240,235,${ripple.opacity * .7})`
        context.stroke()
        return true
      })

      context.fillStyle = '#e9fbf9'
      drops = drops.filter((drop) => {
        drop.speed += .45 * step
        drop.y += drop.speed * step
        if (drop.y >= surface) {
          for (let i = 0; i < 3; i++) ripples.push({ x: drop.x, radius: 4 + i * 14, opacity: 1 - i * .25 })
          for (let i = 0; i < 12; i++) {
            splashes.push({
              x: drop.x, y: surface, vx: (Math.random() - .5) * 5,
              vy: -2 - Math.random() * 5, radius: 1.5 + Math.random() * 2.5,
            })
          }
          return false
        }
        context.beginPath()
        context.moveTo(drop.x, drop.y - 12)
        context.quadraticCurveTo(drop.x + 6, drop.y - 1, drop.x, drop.y + 3)
        context.quadraticCurveTo(drop.x - 6, drop.y - 1, drop.x, drop.y - 12)
        context.fill()
        return true
      })

      splashes = splashes.filter((splash) => {
        splash.vy += .3 * step
        splash.x += splash.vx * step
        splash.y += splash.vy * step
        if (splash.y > surface + 4) return false
        context.beginPath()
        context.arc(splash.x, splash.y, splash.radius, 0, Math.PI * 2)
        context.fill()
        return true
      })
    }

    function animate(now: number) {
      draw(previousTime ? Math.min((now - previousTime) / 1000, .04) : 0)
      previousTime = now
      frameId = requestAnimationFrame(animate)
    }

    function syncAnimation() {
      cancelAnimationFrame(frameId)
      previousTime = 0
      if (motion.matches) {
        drops = []
        ripples = []
        splashes = []
        time = 0
        draw(0)
      } else if (visible && !document.hidden) {
        frameId = requestAnimationFrame(animate)
      }
    }

    function resize() {
      if (!canvas || !context) return
      const density = Math.min(devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * density
      canvas.height = height * density
      context.setTransform(density, 0, 0, density, 0, 0)
      draw(0)
    }

    function addDrop(x: number) {
      if (!motion.matches && visible && !document.hidden) drops.push({ x, y: -10, speed: 0 })
    }

    function onPointer(event: PointerEvent) {
      if (!(event.target instanceof Element) || event.target.closest('a,button') || !canvas) return
      addDrop(event.clientX - canvas.getBoundingClientRect().left)
    }

    function onScroll() {
      if (motion.matches && visible) draw(0)
    }

    const sizeObserver = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncAnimation()
    })
    resize()
    sizeObserver.observe(canvas)
    visibilityObserver.observe(hero)
    hero.addEventListener('pointerdown', onPointer)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', syncAnimation)
    motion.addEventListener('change', syncAnimation)
    const firstDrop = window.setTimeout(() => addDrop(width * .5), 700)
    const nextDrop = window.setInterval(() => addDrop(width * (.15 + Math.random() * .7)), 5200)
    syncAnimation()

    return () => {
      cancelAnimationFrame(frameId)
      clearTimeout(firstDrop)
      clearInterval(nextDrop)
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      hero.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', syncAnimation)
      motion.removeEventListener('change', syncAnimation)
    }
  }, [])

  return <canvas ref={ref} id="sea" aria-hidden="true" />
}
