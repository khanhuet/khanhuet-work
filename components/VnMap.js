'use client'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import VN from '@/content/vn.json'
import { trips as allTrips } from '@/content/site'

// Map of Vietnam (Natural Earth data) with the Hoang Sa and Truong Sa archipelagos.
// Scroll / pinch to zoom, drag to pan. Trip pins open their album.
// Props: trips, active (trip id to fly to and mark "You're here"), onPick(trip), className
const LON0 = 101.6, LAT0 = 23.6, S = 40
const proj = (lng, lat) => [(lng - LON0) * S, (LAT0 - lat) * S * 1.04]
const star = (cx, cy, r) => {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2)
  }
  return d + 'Z'
}

export default function VnMap({ trips = allTrips, active = null, onPick = null, className = '' }) {
  const ref = useRef(null)
  const api = useRef(null)
  const router = useRouter()

  useEffect(() => {
    const svg = ref.current
    const [, , VW, VH] = VN.vb
    const pt = (t) => (t.place ? VN.pts[t.place] : proj(t.lng, t.lat))
    const hull = (ps, pad) => {
      const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1])
      return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, (Math.max(...xs) - Math.min(...xs)) / 2 + pad, (Math.max(...ys) - Math.min(...ys)) / 2 + pad]
    }
    const [pcx, pcy, prx, pry] = hull(VN.para, 12), [scx, scy, srx, sry] = hull(VN.spr, 14)
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    const [hx, hy] = VN.pts.hanoi, [cx0, cy0] = VN.pts.hcm
    // graticule every 2 degrees
    let grid = ''
    for (let lng = 100; lng <= 118; lng += 2) { const [x] = proj(lng, 0); grid += `<line x1="${x}" y1="-200" x2="${x}" y2="${VH + 200}"/>` }
    for (let lat = 6; lat <= 26; lat += 2) { const [, y] = proj(0, lat); grid += `<line x1="-200" y1="${y}" x2="${VW + 200}" y2="${y}"/>` }
    const pins = trips.map((t) => {
      const [x, y] = pt(t), l = t.labelLeft, on = interactive(t)
      return `<g class="pin${on ? '' : ' later'}" data-id="${esc(t.id)}" data-x="${x}" data-y="${y}">${on ? `<circle class="pr" cx="${x}" cy="${y}" data-r="6" />` : ''}<circle class="pd" cx="${x}" cy="${y}" data-r="5"/><text x="${x}" y="${y}" data-dx="${l ? -11 : 11}" data-dy="4" data-fs="13" text-anchor="${l ? 'end' : 'start'}">${esc(t.name)}</text></g>`
    }).join('')
    svg.innerHTML = `<defs>
<linearGradient id="vnLand" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#1F2A33"/><stop offset="1" stop-color="#121A22"/></linearGradient>
<pattern id="vnDots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.25" cy="1.25" r=".55" fill="#C6FF3D" fill-opacity=".22"/></pattern>
<filter id="vnGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="vnClip"><path d="${VN.main}"/></clipPath>
</defs>
<g class="grat">${grid}</g>
<text class="sea" x="${VW * 0.62}" y="${VH * 0.62}" data-fs="15">EAST SEA</text>
<text class="sea" x="${VW * 0.27}" y="${VH * 0.93}" data-fs="12">GULF OF THAILAND</text>
<path class="glow" d="${VN.main}" filter="url(#vnGlow)"/>
<path class="land" d="${VN.main}"/>
<rect class="dots" x="0" y="0" width="${VW}" height="${VH}" fill="url(#vnDots)" clip-path="url(#vnClip)"/>
<path class="edge" d="${VN.main}"/>
<ellipse class="arch" cx="${pcx}" cy="${pcy}" rx="${prx}" ry="${pry}"/>
<ellipse class="arch" cx="${scx}" cy="${scy}" rx="${srx}" ry="${sry}"/>
${VN.para.concat(VN.spr).map(([x, y]) => `<circle class="isl" cx="${x}" cy="${y}" data-r="1.8"/>`).join('')}
<text class="arl" x="${pcx}" y="${pcy - pry}" data-dy="-6" text-anchor="middle" data-fs="12">Hoang Sa Archipelago</text>
<text class="arl sm" x="${pcx}" y="${pcy - pry}" data-dy="9" text-anchor="middle" data-fs="10">(Vietnam)</text>
<text class="arl" x="${scx}" y="${scy - sry}" data-dy="-18" text-anchor="middle" data-fs="12">Truong Sa Archipelago</text>
<text class="arl sm" x="${scx}" y="${scy - sry}" data-dy="-4" text-anchor="middle" data-fs="10">(Vietnam)</text>
<g class="city"><circle cx="${cx0}" cy="${cy0}" data-r="3" fill="#7C8592"/><text x="${cx0}" y="${cy0}" data-dx="-8" data-dy="4" data-fs="11" text-anchor="end">Ho Chi Minh City</text></g>
${pins}
<g class="cap"><path class="star" data-star="${hx},${hy},7"/><text x="${hx}" y="${hy}" data-dx="-12" data-dy="4" data-fs="13" text-anchor="end">Hanoi · Home</text></g>
<g class="here" style="display:none"><circle class="hr" data-r="16"/><circle class="hr2" data-r="7"/><text class="ht" data-dy="-20" data-fs="13" text-anchor="middle">You're here</text></g>
`
    let vb = { x: 0, y: 0, w: VW, h: VH }, home = null, anim = 0
    const W = () => svg.getBoundingClientRect().width
    const draw = () => {
      if (!W()) return
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`)
      const k = vb.w / W(), z = home ? home.w / vb.w : 1
      svg.querySelectorAll('[data-r]').forEach((c) => c.setAttribute('r', c.dataset.r * k * (c.classList.contains('isl') ? Math.max(1, 1.6 * z ** 0.3) : 1)))
      svg.querySelectorAll('[data-star]').forEach((p) => { const [x, y, r] = p.dataset.star.split(',').map(Number); p.setAttribute('d', star(x, y, r * k)) })
      svg.querySelectorAll('[data-fs]').forEach((t) => {
        t.style.fontSize = t.dataset.fs * k + 'px'; t.style.strokeWidth = 3 * k + 'px'
        if (t.dataset.dx) t.setAttribute('dx', t.dataset.dx * k)
        if (t.dataset.dy) t.setAttribute('dy', t.dataset.dy * k)
      })
      svg.querySelectorAll('.edge,.land,.arch').forEach((p) => p.style.strokeWidth = '')
      svg.querySelector('.glow').style.strokeWidth = 6 * k + 'px'
    }
    const fit = () => {
      const r = svg.getBoundingClientRect()
      if (!r.width) return
      const ar = r.width / r.height
      let w = VW, h = VH
      if (w / h < ar) w = h * ar; else h = w / ar
      vb = { x: (VW - w) / 2, y: (VH - h) / 2, w, h }
      home = { ...vb }
      draw()
    }
    const animateTo = (target, ms = 900) => {
      cancelAnimationFrame(anim)
      const from = { ...vb }, t0 = performance.now()
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
      const step = (t) => {
        const p = Math.min(1, (t - t0) / ms), e = ease(p)
        vb = { x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e }
        draw()
        if (p < 1) anim = requestAnimationFrame(step)
      }
      anim = requestAnimationFrame(step)
    }
    const zoomAt = (f, cx, cy) => {
      cancelAnimationFrame(anim)
      const r = svg.getBoundingClientRect()
      const mx = vb.x + ((cx - r.left) / r.width) * vb.w, my = vb.y + ((cy - r.top) / r.height) * vb.h
      const nw = Math.min(home.w * 1.05, Math.max(home.w / 14, vb.w * f)), s = nw / vb.w
      vb = { x: mx - (mx - vb.x) * s, y: my - (my - vb.y) * s, w: nw, h: vb.h * s }
      draw()
    }
    const focus = (id) => {
      const here = svg.querySelector('.here')
      svg.querySelectorAll('.pin').forEach((p) => p.classList.toggle('act', p.dataset.id === id))
      svg.classList.toggle('focused', !!id)
      const t = trips.find((x) => x.id === id)
      if (!t || !home) { here.style.display = 'none'; if (home) animateTo(home); return }
      const [x, y] = pt(t)
      here.style.display = ''
      here.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', x); c.setAttribute('cy', y) })
      const ht = here.querySelector('text'); ht.setAttribute('x', x); ht.setAttribute('y', y)
      const w = home.w / 3.2, h = home.h / 3.2
      animateTo({ x: x - w / 2, y: y - h / 2, w, h })
    }
    const wheel = (e) => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.18 : 1 / 1.18, e.clientX, e.clientY) }
    const ptrs = new Map()
    let pinch = 0, moved = 0
    const down = (e) => { cancelAnimationFrame(anim); svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; svg.classList.add('drag') }
    const mv = (e) => {
      if (!ptrs.has(e.pointerId)) return
      const p = ptrs.get(e.pointerId), r = svg.getBoundingClientRect()
      if (ptrs.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); vb.x -= (dx / r.width) * vb.w; vb.y -= (dy / r.height) * vb.h; draw() }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoomAt(pinch / d, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch = d; moved = 99 }
    }
    const up = (e) => {
      const target = document.elementFromPoint(e.clientX, e.clientY)
      const pin = target?.closest?.('.pin[data-id]:not(.later)') || (onPick && target?.closest?.('.pin[data-id]'))
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (!ptrs.size) svg.classList.remove('drag')
      if (e.type === 'pointerup' && pin && moved < 6) {
        const t = trips.find((x) => x.id === pin.dataset.id)
        if (onPick) onPick(t); else router.push('/travel/' + t.id)
      }
    }
    svg.addEventListener('wheel', wheel, { passive: false })
    svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', mv)
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up)
    let first = true
    const ro = new ResizeObserver(() => { const was = home && vb.w !== home.w; fit(); if (first || was) { first = false; if (api.current?.pending) { focus(api.current.pending); api.current.pending = null } } })
    ro.observe(svg)
    const root = svg.closest('.map')
    const btn = (sel, f) => { const b = root?.querySelector(sel); if (b) b.onclick = f }
    const mid = () => { const r = svg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
    btn('[data-z="in"]', () => zoomAt(1 / 1.5, ...mid())); btn('[data-z="out"]', () => zoomAt(1.5, ...mid())); btn('[data-z="re"]', () => { svg.querySelector('.here').style.display = 'none'; svg.classList.remove('focused'); svg.querySelectorAll('.pin.act').forEach((p) => p.classList.remove('act')); animateTo(home) })
    api.current = { focus: (id) => (home ? focus(id) : (api.current.pending = id)), pending: api.current?.pending || null }
    return () => { ro.disconnect(); cancelAnimationFrame(anim); svg.removeEventListener('wheel', wheel) }
    function interactive(t) { return onPick ? true : t.photos?.length > 0 }
  }, [router, trips, onPick])

  useEffect(() => { api.current?.focus(active) }, [active])

  return (
    <div className={'card map rv ' + className}>
      <div className="zc">
        <button data-z="in" aria-label="Zoom in"><i className="fa-solid fa-plus" /></button>
        <button data-z="out" aria-label="Zoom out"><i className="fa-solid fa-minus" /></button>
        <button data-z="re" aria-label="Reset map"><i className="fa-solid fa-expand" /></button>
      </div>
      <svg ref={ref} role="img" aria-label="Map of Vietnam with the Hoang Sa and Truong Sa archipelagos" />
      <p className="map-note"><span className="flag" aria-hidden="true">★</span> Hoang Sa (Paracel) and Truong Sa (Spratly) archipelagos are part of Vietnam.</p>
    </div>
  )
}
