'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { logos } from '@/content/logos'
import { tet } from '@/content/site'
import { toast } from '@/lib/toast'

// Site-wide effects: cursor glow, scroll reveal, counters, timeline, sound,
// Konami robot, toast messages and Tết mode with pixel fireworks.
export default function Effects() {
  const path = usePathname()
  const [msg, setMsg] = useState('')
  const [robot, setRobot] = useState(0)

  // toast
  useEffect(() => {
    let t
    const on = (e) => { setMsg(e.detail); clearTimeout(t); t = setTimeout(() => setMsg(''), 2600) }
    addEventListener('kh-toast', on)
    return () => removeEventListener('kh-toast', on)
  }, [])

  // glow + sound + konami (once)
  useEffect(() => {
    const move = (e) => { document.documentElement.style.setProperty('--gx', e.clientX + 'px'); document.documentElement.style.setProperty('--gy', e.clientY + 'px') }
    addEventListener('pointermove', move)
    let snd = false, ctx = null
    try { snd = localStorage.getItem('kh-sound') === '1' } catch {}
    const onSnd = (e) => { snd = e.detail; if (snd) beep(880) }
    const beep = (f) => {
      if (!snd) return
      try {
        ctx = ctx || new AudioContext()
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.type = 'square'; o.frequency.value = f
        g.gain.setValueAtTime(0.05, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09)
        o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.1)
      } catch {}
    }
    const click = (e) => { const b = e.target.closest('a,button'); if (b) beep(b.classList.contains('pri') ? 990 : 660) }
    const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
    let k = 0
    const key = (e) => {
      if (e.target.closest?.('input,textarea,[contenteditable]')) return
      k = e.key === KON[k] || e.key.toLowerCase() === KON[k] ? k + 1 : e.key === KON[0] ? 1 : 0
      if (k === KON.length) { k = 0; runRobot() }
    }
    const runRobot = () => { setRobot((r) => r + 1); toast('Beep boop. Zero bots here, just one friendly robot.') }
    addEventListener('kh-sound', onSnd); addEventListener('click', click); addEventListener('keydown', key); addEventListener('kh-robot', runRobot)
    return () => { removeEventListener('pointermove', move); removeEventListener('kh-sound', onSnd); removeEventListener('click', click); removeEventListener('keydown', key); removeEventListener('kh-robot', runRobot) }
  }, [])

  // reveal + counters + timeline (every page)
  useEffect(() => {
    const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('.rv:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; rio.observe(el) })
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      const el = e.target, n = +el.dataset.n, s = el.dataset.s || ''
      let v = 0
      const st = setInterval(() => { v += Math.max(1, Math.ceil(n / 30)); if (v >= n) { v = n; clearInterval(st) } el.textContent = v + s }, 30)
      cio.unobserve(el)
    }), { threshold: 0.6 })
    document.querySelectorAll('.cnt').forEach((e) => cio.observe(e))
    const tl = document.querySelector('.tl'), fill = document.querySelector('.tl .fill'), ms = [...document.querySelectorAll('.ms')]
    const onScroll = () => {
      if (!tl) return
      const r = tl.getBoundingClientRect(), mid = innerHeight * 0.6
      fill.style.height = Math.max(0, Math.min(r.height, mid - r.top)) + 'px'
      ms.forEach((m) => m.classList.toggle('on', m.getBoundingClientRect().top < mid))
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { rio.disconnect(); cio.disconnect(); removeEventListener('scroll', onScroll) }
  }, [path])

  // Tết mode
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
    const forced = new URLSearchParams(location.search).get('tet') === '1'
    let on = forced || (today >= tet.from && today <= tet.to)
    const cv = document.getElementById('fw'), x = cv.getContext('2d')
    let parts = [], raf = 0
    const size = () => { cv.width = innerWidth / 4; cv.height = innerHeight / 4 }
    const burst = () => {
      const bx = Math.random() * cv.width, by = Math.random() * cv.height * 0.5 + 10, c = ['#FFD23D', '#FF4D3D', '#FFF3B0'][Math.floor(Math.random() * 3)]
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, s = Math.random() * 1.4 + 0.6; parts.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 40, c }) }
    }
    const loop = () => {
      x.clearRect(0, 0, cv.width, cv.height)
      if (Math.random() < 0.04) burst()
      parts = parts.filter((p) => p.l-- > 0)
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.02; x.fillStyle = p.c; x.globalAlpha = p.l / 40; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1) }
      x.globalAlpha = 1
      raf = requestAnimationFrame(loop)
    }
    const apply = () => {
      document.body.classList.toggle('tet', on)
      cancelAnimationFrame(raf); x.clearRect(0, 0, cv.width, cv.height)
      if (on && !matchMedia('(prefers-reduced-motion: reduce)').matches) { size(); loop() }
      const b = document.getElementById('tetBtn'); if (b) b.textContent = on ? 'Exit Tết mode' : 'Preview Tết mode'
    }
    const toggle = () => { on = !on; apply(); if (on) toast('Chúc mừng năm mới!') }
    apply()
    addEventListener('kh-tet', toggle); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('kh-tet', toggle); removeEventListener('resize', size) }
  }, [])

  return (
    <>
      <div className="glow" />
      <canvas id="fw" aria-hidden="true" />
      <div className={'toast' + (msg ? ' on' : '')} role="status">{msg}</div>
      {robot > 0 && <div id="robot" key={robot} className="run" dangerouslySetInnerHTML={{ __html: logos.zerobots }} />}
    </>
  )
}
