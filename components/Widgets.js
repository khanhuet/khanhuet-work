'use client'
import { useEffect, useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { site } from '@/content/site'

export function SocialTile({ s, children }) {
  if (s.copy) {
    return (
      <a href="#" role="button" style={{ '--c': s.color }} className="rv" onClick={async (e) => {
        e.preventDefault()
        try { await navigator.clipboard.writeText(s.copy) } catch {}
        toast(`${s.name} username copied: ${s.copy}`)
      }}>{children}</a>
    )
  }
  return <a href={s.url} target="_blank" rel="noopener" style={{ '--c': s.color }} className="rv">{children}</a>
}

export function CopyButton({ text, label = 'Copy', done = 'Copied!', icon = 'fa-regular fa-copy', className = 'btn pri' }) {
  return (
    <button className={className} onClick={async () => { try { await navigator.clipboard.writeText(text); toast(done) } catch { toast(text) } }}>
      <i className={icon} /> {label}
    </button>
  )
}

export function SaveContact() {
  const save = () => {
    const v = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${site.name}`, 'N:Khanh;Nguyen Van;;;', 'NICKNAME:KHANHUET', `EMAIL:${site.email}`, `URL:${site.url}`, 'X-SOCIALPROFILE;type=x:https://x.com/0xKevin42069', 'X-SOCIALPROFILE;type=telegram:https://t.me/khanhuet', 'END:VCARD'].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' }))
    a.download = 'khanhuet.vcf'
    a.click()
  }
  return <button className="btn" onClick={save}><i className="fa-regular fa-address-card" /> Save contact</button>
}

export function ShareSite() {
  const share = async () => {
    try { if (navigator.share) return await navigator.share({ title: 'khanhuet', url: site.url }) } catch { return }
    try { await navigator.clipboard.writeText(site.url); toast('Link copied!') } catch { toast(site.url) }
  }
  return <button className="btn" onClick={share}><i className="fa-solid fa-arrow-up-from-bracket" /> Share</button>
}

export function TetButton() {
  return <button id="tetBtn" onClick={() => window.dispatchEvent(new Event('kh-tet'))}>Preview Tết mode</button>
}

export function WorkForm() {
  const [state, setState] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    setState('sending')
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(f)) }).catch(() => null)
    if (r?.ok) { setState('ok'); e.target.reset() } else setState('err')
  }
  return (
    <form className="card rv frm" onSubmit={submit}>
      <h2 style={{ fontSize: 36 }}>Work with me.</h2>
      <p style={{ color: 'var(--mute)', margin: 0 }}>Tell me what you have in mind. It lands straight in my inbox.</p>
      <div className="seg" role="radiogroup" aria-label="Type">
        {['Partnership', 'KOL / Promo', 'Investment', 'Other'].map((t, i) => (
          <label key={t}><input type="radio" name="kind" value={t} defaultChecked={!i} /><span>{t}</span></label>
        ))}
      </div>
      <div className="two" style={{ gap: 12 }}>
        <input name="name" placeholder="Your name" required maxLength={80} aria-label="Your name" />
        <input name="contact" placeholder="Email or Telegram" required maxLength={120} aria-label="Email or Telegram" />
      </div>
      <textarea name="body" rows={3} placeholder="A few lines about your idea" maxLength={2000} aria-label="Message" />
      <input name="website" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} aria-hidden="true" />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn pri" disabled={state === 'sending'}><i className="fa-regular fa-paper-plane" /> {state === 'sending' ? 'Sending…' : 'Send message'}</button>
        {state === 'ok' && <span className="ok">Thanks! I’ll get back to you soon.</span>}
        {state === 'err' && <span className="err">Could not send. Please email me instead.</span>}
      </div>
    </form>
  )
}

export function Newsletter() {
  const [state, setState] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const email = new FormData(e.target).get('email')
    setState('sending')
    const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => null)
    if (r?.ok) { setState('ok'); e.target.reset() } else setState('err')
  }
  return (
    <>
      <form className="nlf" onSubmit={submit}>
        <input type="email" name="email" placeholder="you@email.com" required aria-label="Email" />
        <button className="btn pri" disabled={state === 'sending'}>Subscribe</button>
      </form>
      {state === 'ok' && <p className="ok">You’re in. See you in the next builder log.</p>}
      {state === 'err' && <p className="err">Could not subscribe right now. Try again later.</p>}
    </>
  )
}

const short = (a) => a.slice(0, 5) + '…' + a.slice(-4)
const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000
  if (s < 3600) return Math.max(1, Math.round(s / 60)) + 'm'
  if (s < 86400) return Math.round(s / 3600) + 'h'
  return Math.round(s / 86400) + 'd'
}

export function GmWall({ initial }) {
  const [list, setList] = useState(initial)
  const [busy, setBusy] = useState(false)
  const say = async () => {
    const eth = window.ethereum
    if (!eth) return toast('Open this page in a wallet browser (MetaMask, Binance Wallet…) to say GM')
    const message = (prompt('Your GM message (max 100 characters)', 'gm Khanh!') || '').trim().slice(0, 100)
    if (!message) return
    setBusy(true)
    try {
      const [address] = await eth.request({ method: 'eth_requestAccounts' })
      const ts = Date.now()
      const text = `GM to Khanh on khanhuet.work\nMessage: ${message}\nTime: ${ts}`
      const hex = '0x' + Array.from(new TextEncoder().encode(text)).map((b) => b.toString(16).padStart(2, '0')).join('')
      const signature = await eth.request({ method: 'personal_sign', params: [hex, address] })
      const r = await fetch('/api/gm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address, message, ts, signature }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setList((l) => [j.gm, ...l].slice(0, 30))
      toast('GM saved. Thanks!')
    } catch (e) {
      toast(e.message || 'Cancelled')
    }
    setBusy(false)
  }
  const bg = (a) => `linear-gradient(135deg,#${a.slice(2, 8)},#${a.slice(-6)})`
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: 36 }}>GM wall.</h2>
        <button className="btn pri" onClick={say} disabled={busy}><i className="fa-solid fa-wallet" /> Connect wallet &amp; say GM</button>
      </div>
      <p style={{ color: 'var(--mute)', margin: '10px 0 18px' }}>Sign a free message with your wallet to leave a GM. No gas, no transaction.</p>
      {list.length ? (
        <div className="gm">{list.map((g) => (
          <div key={g.id}><span className="av" style={{ background: bg(g.address) }} /><span><b>{short(g.address)}</b><br />{g.message}</span><small>{ago(g.created_at)}</small></div>
        ))}</div>
      ) : <p className="note">Be the first to say GM.</p>}
    </>
  )
}

export function ShotSlider({ name, color, shots }) {
  const list = shots.length ? shots : [null]
  const [i, setI] = useState(0)
  useEffect(() => {
    if (list.length < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % list.length), 5000)
    return () => clearInterval(t)
  }, [list.length])
  return (
    <div className="sw" style={{ '--c': color }}>
      {list.map((src, k) => (
        <div key={k} className={'s' + (k === i ? ' on' : '')} style={!src ? { background: `radial-gradient(80% 90% at 80% 10%, color-mix(in srgb, ${color} 32%, transparent), transparent), #0D1116` } : undefined}>
          {src ? <img src={src} alt={`${name} screenshot ${k + 1}`} loading="lazy" /> : <span>{name}</span>}
        </div>
      ))}
      {list.length > 1 && <div className="bar">{list.map((_, k) => <i key={k + '-' + i} className={k === i ? 'on' : k < i ? 'done' : ''}><b /></i>)}</div>}
    </div>
  )
}

export function PhoneChat({ chat }) {
  const [items, setItems] = useState([])
  const timers = useRef([])
  useEffect(() => {
    const run = () => {
      setItems([])
      let t = 500
      chat.forEach((m) => {
        if (m[0] === 'b') {
          timers.current.push(setTimeout(() => setItems((x) => [...x, ['typ']]), t)); t += 900
          timers.current.push(setTimeout(() => setItems((x) => [...x.filter((y) => y[0] !== 'typ'), m]), t))
        } else timers.current.push(setTimeout(() => setItems((x) => [...x, m]), t))
        t += 1200
      })
      timers.current.push(setTimeout(run, t + 3000))
    }
    run()
    return () => timers.current.forEach(clearTimeout)
  }, [chat])
  return (
    <div className="tgc">
      {items.map((m, k) => m[0] === 'typ'
        ? <div key={k} className="typ"><i /><i /><i /></div>
        : <div key={k} className={'mg ' + m[0]}>{m[1]}{m[2] && <div className="kb">{m[2].map((b) => <span key={b}>{b}</span>)}</div>}<small>9:41{m[0] === 'u' ? ' ✓✓' : ''}</small></div>)}
    </div>
  )
}

export function Gallery({ title, photos }) {
  const [open, setOpen] = useState(-1)
  const rail = useRef(null)
  useEffect(() => {
    if (open < 0) return
    requestAnimationFrame(() => rail.current?.children[open]?.scrollIntoView({ inline: 'center' }))
    const key = (e) => {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') rail.current.scrollBy({ left: rail.current.clientWidth, behavior: 'smooth' })
      if (e.key === 'ArrowLeft') rail.current.scrollBy({ left: -rail.current.clientWidth, behavior: 'smooth' })
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open])
  const move = (d) => rail.current.scrollBy({ left: d * rail.current.clientWidth, behavior: 'smooth' })
  return (
    <>
      <div className="mas">{photos.map((p, i) => <button key={p} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}><img src={p} alt={`${title} photo ${i + 1}`} loading="lazy" /></button>)}</div>
      {open >= 0 && (
        <div className="lb">
          <div className="bar"><span>{title}</span><button onClick={() => setOpen(-1)} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>
          <div className="rail" ref={rail}>{photos.map((p, i) => <div key={p}><img src={p} alt={`${title} photo ${i + 1}`} /></div>)}</div>
          <div className="bar"><button onClick={() => move(-1)} aria-label="Previous"><i className="fa-solid fa-arrow-left" /></button><span>Swipe or use ← →</span><button onClick={() => move(1)} aria-label="Next"><i className="fa-solid fa-arrow-right" /></button></div>
        </div>
      )}
    </>
  )
}
