'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { logos } from '@/content/logos'
import { THEMES, themeFor } from '@/content/themes'
import { toast } from '@/lib/toast'

// Site-wide effects: cursor glow, scroll reveal, counters, timeline, sound,
// Konami robot, toast messages and holiday themes with pixel effects.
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
      ms.forEach((m) => m.classList.toggle('lit', m.getBoundingClientRect().top < mid))
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { rio.disconnect(); cio.disconnect(); removeEventListener('scroll', onScroll) }
  }, [path])

  // Holiday themes: automatic by date, or picked by hand (saved in this browser)
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
    const auto = themeFor(today)
    const q = new URLSearchParams(location.search).get('theme') || (new URLSearchParams(location.search).get('tet') === '1' ? 'tet' : null)
    let pick = 'auto'
    try { pick = localStorage.getItem('kh-theme') || 'auto' } catch {}
    if (q) pick = q
    const cv = document.getElementById('fw'), x = cv.getContext('2d')
    let parts = [], raf = 0, cur = null, fx = null
    const size = () => { cv.width = Math.ceil(innerWidth / 4); cv.height = Math.ceil(innerHeight / 4) }
    const W = () => cv.width, H = () => cv.height
    const R = Math.random
    const spawn = {
      snow: () => ({ x: R() * W(), y: -2, vx: (R() - 0.5) * 0.15, vy: 0.12 + R() * 0.2, s: R() < 0.2 ? 2 : 1, c: '#FFFFFF', a: 0.5 + R() * 0.5, l: 9999 }),
      hearts: () => ({ x: R() * W(), y: H() + 4, vx: (R() - 0.5) * 0.1, vy: -(0.15 + R() * 0.2), sp: SPR.heart, c: R() < 0.5 ? '#FF5C9A' : '#FF2E63', a: 0.85, l: 9999 }),
      coins: () => ({ x: R() * W(), y: -6, vx: 0, vy: 0.2 + R() * 0.25, sp: SPR.coin, c: '#E2B33C', a: 0.9, l: 9999 }),
      lanterns: () => ({ x: R() * W(), y: H() + 6, vx: (R() - 0.5) * 0.06, vy: -(0.1 + R() * 0.12), sp: SPR.lantern, c: R() < 0.5 ? '#FF4D3D' : '#FFB23D', a: 0.9, l: 9999, glow: 1 }),
      bats: () => ({ x: -8, y: R() * H() * 0.6, vx: 0.3 + R() * 0.3, vy: (R() - 0.5) * 0.1, sp: SPR.bat, c: R() < 0.7 ? '#9B5CFF' : '#FF8A1F', a: 0.85, l: 9999, flap: 1 }),
      leaves: () => ({ x: R() * W(), y: -4, vx: (R() - 0.2) * 0.2, vy: 0.15 + R() * 0.2, sp: SPR.leaf, c: ['#FF9F43', '#E1641F', '#C0392B', '#F5B041'][Math.floor(R() * 4)], a: 0.9, l: 9999, sway: R() * 6 }),
    }
    const RATE = { snow: 0.5, hearts: 0.05, coins: 0.05, lanterns: 0.03, bats: 0.02, leaves: 0.06 }
    const burst = (cols) => {
      const bx = R() * W(), by = R() * H() * 0.5 + 10, c = cols[Math.floor(R() * cols.length)]
      for (let i = 0; i < 26; i++) { const an = (i / 26) * Math.PI * 2, sp = R() * 1.4 + 0.6; parts.push({ x: bx, y: by, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 40, c, fw: 1 }) }
    }
    const loop = (t) => {
      x.clearRect(0, 0, W(), H())
      if (fx === 'fireworks' || fx === 'tet') { if (R() < 0.04) burst(fx === 'tet' ? ['#FFD23D', '#FF4D3D', '#FFF3B0'] : ['#FFD23D', '#7C5CFF', '#3DDCFF', '#FF5C9A', '#FFFFFF']) }
      else if (spawn[fx] && R() < RATE[fx] && parts.length < (fx === 'snow' ? 220 : 40)) parts.push(spawn[fx]())
      parts = parts.filter((p) => p.l-- > 0 && p.y > -12 && p.y < H() + 12 && p.x > -12 && p.x < W() + 12)
      for (const p of parts) {
        p.x += p.vx + (p.sway ? Math.sin((t / 700) + p.sway) * 0.15 : 0); p.y += p.vy
        if (p.fw) { p.vy += 0.02; x.globalAlpha = p.l / 40 } else x.globalAlpha = p.a
        x.fillStyle = p.c
        if (p.sp) {
          const sp = p.flap && Math.floor(t / 180) % 2 ? SPR.bat2 : p.sp
          sp.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] !== '.') { x.fillStyle = row[rx] === 'o' ? '#0A0C0F' : row[rx] === 'w' ? '#FFF3B0' : p.c; x.fillRect(Math.round(p.x) + rx, Math.round(p.y) + ry, 1, 1) } })
        } else x.fillRect(Math.round(p.x), Math.round(p.y), p.s || 1, p.s || 1)
      }
      x.globalAlpha = 1
      raf = requestAnimationFrame(loop)
    }
    const apply = (announce) => {
      const key = pick === 'auto' ? auto : pick === 'none' ? null : pick
      if (cur) document.body.classList.remove('th-' + cur)
      document.body.classList.remove('tet')
      cur = THEMES[key] ? key : null
      if (cur) { document.body.classList.add('th-' + cur); if (cur === 'tet') document.body.classList.add('tet') }
      document.documentElement.dataset.theme = cur || ''
      fx = cur ? THEMES[cur].fx : null
      cancelAnimationFrame(raf); parts = []; x.clearRect(0, 0, cv.width, cv.height)
      if (fx && !matchMedia('(prefers-reduced-motion: reduce)').matches) { size(); raf = requestAnimationFrame(loop) }
      dispatchEvent(new CustomEvent('kh-theme-state', { detail: { pick, active: cur, auto } }))
      if (cur && announce) toast(THEMES[cur].emoji + ' ' + THEMES[cur].hello)
    }
    const onPick = (e) => { pick = e.detail; try { localStorage.setItem('kh-theme', pick) } catch {} apply(true) }
    const onAsk = () => dispatchEvent(new CustomEvent('kh-theme-state', { detail: { pick, active: cur, auto } }))
    const onTet = () => onPick({ detail: cur === 'tet' ? 'auto' : 'tet' })
    let greeted = false
    try { greeted = sessionStorage.getItem('kh-greet') === today } catch {}
    apply(!greeted)
    try { sessionStorage.setItem('kh-greet', today) } catch {}
    addEventListener('kh-theme', onPick); addEventListener('kh-theme-ask', onAsk); addEventListener('kh-tet', onTet); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('kh-theme', onPick); removeEventListener('kh-theme-ask', onAsk); removeEventListener('kh-tet', onTet); removeEventListener('resize', size) }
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

// Tiny pixel sprites for the theme effects (x = colour, o = dark, w = light)
const SPR = {
  heart: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  coin: ['.xxxx.', 'xwoowx', 'xoxxox', 'xwoowx', 'xoxxox', 'xwoowx', '.xxxx.'],
  lantern: ['..oo..', '.xxxx.', 'xxwwxx', 'xxwwxx', 'xxxxxx', '.xxxx.', '..oo..', '..x...'],
  bat: ['x.....x', 'xx...xx', 'xxxxxxx', '.xx.xx.', '..x.x..'],
  bat2: ['.......', '...x...', 'xxxxxxx', 'x.x.x.x', '.......'],
  leaf: ['..xx', '.xxx', 'xxx.', 'xx..', 'x...'],
}
