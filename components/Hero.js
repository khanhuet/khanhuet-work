'use client'
import { useEffect, useState } from 'react'
import { site } from '@/content/site'

export function PhotoSlider({ photos = site.portraits }) {
  const [i, setI] = useState(0)
  const n = photos.length
  useEffect(() => {
    if (n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 5000)
    return () => clearInterval(t)
  }, [n])
  return (
    <div className="ava">
      {photos.map((src, k) => (
        <img key={src} src={src} alt={k === 0 ? `${site.name} portrait` : ''} className={k === i ? 'on' : ''} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? 'low' : 'high'} />
      ))}
      <div className="tag">
        <span><b>{site.name}</b><br />{site.handle}</span>
        {n > 1 && <span className="bars">{photos.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>}
      </div>
    </div>
  )
}

export function Typing() {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    let wi = 0, ci = 0, del = false, t
    const tick = () => {
      const w = site.typing[wi]
      setTxt(w.slice(0, ci))
      if (!del && ci < w.length) ci++
      else if (!del) { del = true; t = setTimeout(tick, 1600); return }
      else if (ci > 0) ci--
      else { del = false; wi = (wi + 1) % site.typing.length }
      t = setTimeout(tick, del ? 22 : 48)
    }
    tick()
    return () => clearTimeout(t)
  }, [])
  return <div className="term"><b>$</b> <span>{txt}</span><span className="caret" /></div>
}

export function Clock() {
  const [t, setT] = useState('--:--')
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-GB', { timeZone: site.timezone, hour: '2-digit', minute: '2-digit' }))
    f()
    const id = setInterval(f, 15000)
    return () => clearInterval(id)
  }, [])
  return <b style={{ color: 'var(--ink)', fontWeight: 500 }}>{t}</b>
}
