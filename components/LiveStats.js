'use client'
import { useEffect, useRef, useState } from 'react'

// Live numbers from the project websites. Server sends the first values,
// then the browser checks /api/live every 60 seconds.
export default function LiveStats({ items, initial }) {
  const [data, setData] = useState(initial || {})
  const [ago, setAgo] = useState('just now')
  const at = useRef(Date.now())

  useEffect(() => {
    let stop = false
    const load = async () => {
      try {
        const j = await fetch('/api/live', { cache: 'no-store' }).then((r) => r.json())
        if (!stop && j) { setData((d) => ({ ...d, ...j })); at.current = Date.now() }
      } catch {}
    }
    const tick = () => {
      const s = Math.round((Date.now() - at.current) / 1000)
      setAgo(s < 20 ? 'just now' : s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`)
    }
    const a = setInterval(load, 60000), b = setInterval(tick, 5000)
    return () => { stop = true; clearInterval(a); clearInterval(b) }
  }, [])

  return (
    <>
      <div className="ls">
        {items.map((s) => {
          const live = data[s.key] != null
          return (
            <a key={s.key} className="card rv" href={s.url} target="_blank" rel="noopener">
              <Num v={live ? data[s.key] : s.n} />
              <span className="lbl2">{s.label}</span>
              <small><span className={live ? 'dot' : 'dot off'} /><em>{live ? 'live' : 'cached'}</em><i>·</i><span className="src">{s.from}</span></small>
            </a>
          )
        })}
      </div>
      <p className="note"><span className="dot" style={{ width: 6, height: 6, marginRight: 8 }} />Live from the project websites · updated {ago}</p>
    </>
  )
}

function Num({ v }) {
  const [show, setShow] = useState(0)
  const [flash, setFlash] = useState(false)
  const prev = useRef(null)
  const el = useRef(null)
  useEffect(() => {
    const from = prev.current
    const run = (start) => {
      const t0 = performance.now(), dur = start === 0 ? 900 : 500
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3)
        setShow(Math.round(start + (v - start) * e))
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    if (from === null) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(0); io.disconnect() } }, { threshold: 0.5 })
      el.current && io.observe(el.current)
      prev.current = v
      return () => io.disconnect()
    }
    if (from !== v) { run(from); setFlash(true); setTimeout(() => setFlash(false), 1200); prev.current = v }
  }, [v])
  return <b ref={el} className={flash ? 'flash' : ''}>{show.toLocaleString('en-US')}</b>
}
