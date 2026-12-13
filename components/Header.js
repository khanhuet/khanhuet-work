'use client'
import ThemePicker from '@/components/ThemePicker'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { projects, socials } from '@/content/site'
import { toast } from '@/lib/toast'

const NAV = [['About', '/#about'], ['Projects', '/#projects'], ['Hackathons', '/hackathon'], ['Travel', '/travel'], ['Blog', '/blog'], ['Together', '/together'], ['Crypto', '/crypto'], ['Contact', '/#contact']]

export default function Header() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [kp, setKp] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [snd, setSnd] = useState(false)
  const [iosHelp, setIosHelp] = useState(false)
  const installEvt = useRef(null)
  const inputRef = useRef(null)

  const items = [
    ...projects.map((p) => ['fa-solid fa-cube', p.name, '/' + p.slug, 'project']),
    ...NAV.map(([n, h]) => ['fa-solid fa-arrow-right', n, h, 'page']),
    ...socials.filter((s) => s.url && !s.url.startsWith('mailto')).map((s) => [s.icon.startsWith('svg:') ? 'fa-solid fa-link' : s.icon, s.name, s.url, 'social']),
    ['fa-solid fa-robot', 'Run the robot', 'robot', 'fun'],
  ]
  const res = items.filter((c) => c[1].toLowerCase().includes(q.toLowerCase()) || c[3].includes(q.toLowerCase()))

  const go = (c) => {
    if (!c) return
    setKp(false)
    if (c[2] === 'robot') return window.dispatchEvent(new Event('kh-robot'))
    if (c[2].startsWith('/')) router.push(c[2])
    else window.open(c[2], '_blank', 'noopener')
  }

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setQ(''); setSel(0); setKp(true) }
      if (e.key === 'Escape') { setKp(false); setOpen(false) }
    }
    const onPrompt = (e) => { e.preventDefault(); installEvt.current = e }
    addEventListener('keydown', onKey)
    addEventListener('beforeinstallprompt', onPrompt)
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
    try { setSnd(localStorage.getItem('kh-sound') === '1') } catch {}
    return () => { removeEventListener('keydown', onKey); removeEventListener('beforeinstallprompt', onPrompt) }
  }, [])
  useEffect(() => { if (kp) setTimeout(() => inputRef.current?.focus(), 20) }, [kp])
  useEffect(() => { document.documentElement.classList.toggle('dr-open', open) }, [open])

  const toggleSound = () => {
    const v = !snd
    setSnd(v)
    try { localStorage.setItem('kh-sound', v ? '1' : '0') } catch {}
    window.dispatchEvent(new CustomEvent('kh-sound', { detail: v }))
  }

  const download = async () => {
    setOpen(false)
    if (installEvt.current) { installEvt.current.prompt(); installEvt.current = null; return }
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return setIosHelp(true)
    if (matchMedia('(display-mode: standalone)').matches) return toast('The app is already installed')
    toast('Open your browser menu and choose “Install app” or “Add to Home screen”')
  }

  const onKpKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, res.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
    if (e.key === 'Enter') go(res[sel])
  }

  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="/" aria-label="KHANHUET home">KHANHUET</a>
          <nav aria-label="Main">
            {NAV.map(([n, h]) => <a key={n} href={h}>{n}</a>)}
            <button className="nl" onClick={download}>Download</button>
          </nav>
          <div className="hright">
            <button className="hbtn" onClick={() => { setQ(''); setSel(0); setKp(true) }} aria-label="Search"><i className="fa-solid fa-magnifying-glass" /><span>Ctrl K</span></button>
            <span className="hthm"><ThemePicker variant="icon" /></span>
          <button className="hbtn hsnd" onClick={toggleSound} aria-label={snd ? 'Sound on' : 'Sound off'}><i className={`fa-solid fa-volume-${snd ? 'high' : 'xmark'}`} /></button>
            <button className="hbtn mnav" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><i className={`fa-solid fa-${open ? 'xmark' : 'bars'}`} /></button>
          </div>
        </div>
      </header>
      <div className={`dr-bg${open ? ' show' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className={`drawer${open ? ' show' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="dr-hd">
          <span className="brand">KHANHUET</span>
          <button className="hbtn" onClick={() => setOpen(false)} aria-label="Close menu"><i className="fa-solid fa-xmark" /></button>
        </div>
        <nav className="dr-nav">
          {NAV.map(([n, h], i) => <a key={n} href={h} onClick={() => setOpen(false)} style={{ '--d': i }}>{n}<i className="fa-solid fa-chevron-right" /></a>)}
        </nav>
        <div className="dr-ft">
          <ThemePicker variant="row" />
          <button className="dr-row" onClick={toggleSound}><span><i className={`fa-solid fa-volume-${snd ? 'high' : 'xmark'}`} /> Sound effects</span><span className={`sw-t${snd ? ' on' : ''}`}><i /></span></button>
          <button className="btn pri dr-dl" onClick={download}><i className="fa-solid fa-mobile-screen-button" /> Download</button>
          <a className="dr-admin" href="/admin" onClick={() => setOpen(false)}><i className="fa-solid fa-lock" /> Admin</a>
        </div>
      </aside>
      {kp && (
        <div className="kp" onClick={(e) => e.target === e.currentTarget && setKp(false)}>
          <div className="box">
            <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setSel(0) }} onKeyDown={onKpKey} placeholder="Type to search… (try “zero”, “blog”, “x”)" aria-label="Search" />
            <ul>
              {res.length ? res.map((c, i) => (
                <li key={c[1] + c[2]} className={i === sel ? 'sel' : ''} onClick={() => go(c)} onMouseEnter={() => setSel(i)}>
                  <i className={c[0]} />{c[1]}<small>{c[3]}</small>
                </li>
              )) : <li>No results</li>}
            </ul>
          </div>
        </div>
      )}
      {iosHelp && (
        <div className="modal" onClick={() => setIosHelp(false)}>
          <div className="card">
            <h3 style={{ fontSize: 24 }}>Add KHANHUET to your iPhone</h3>
            <p style={{ color: 'var(--mute)', margin: 0 }}>1. Tap the <i className="fa-solid fa-arrow-up-from-bracket" /> Share button in Safari.<br />2. Choose <b>Add to Home Screen</b>.<br />3. Tap <b>Add</b>.</p>
            <button className="btn pri">Got it</button>
          </div>
        </div>
      )}
    </>
  )
}
