'use client'
import { useEffect, useRef, useState } from 'react'

const QUICK = ['What is Khanh building?', 'Which projects are live?', 'How do I contact him?']

export default function AskAI() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([['b', "Hi! I'm Khanh's AI. Ask me anything about him or his projects."]])
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')
  const bd = useRef(null)
  useEffect(() => { bd.current && (bd.current.scrollTop = 1e6) }, [msgs, open])
  // Phone: hide the robot button while the page is scrolling, show it again when scrolling stops
  const [hide, setHide] = useState(false)
  useEffect(() => {
    let t, lastY = scrollY
    const onScroll = () => {
      const y = scrollY
      if (Math.abs(y - lastY) > 4) setHide(true)
      lastY = y
      clearTimeout(t)
      t = setTimeout(() => setHide(false), 700)
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); clearTimeout(t) }
  }, [])

  const ask = async (q) => {
    q = q.trim()
    if (!q || busy) return
    const history = [...msgs.slice(1), ['u', q]]
    setMsgs((m) => [...m, ['u', q]]); setText(''); setBusy(true)
    try {
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-8) }) })
      const j = await r.json()
      setMsgs((m) => [...m, ['b', j.answer || j.error || 'Sorry, something went wrong.']])
    } catch {
      setMsgs((m) => [...m, ['b', 'Sorry, I could not answer right now.']])
    }
    setBusy(false)
  }

  return (
    <>
      <button className={`ai-fab${hide && !open ? ' hide' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}><i className="fa-solid fa-robot" /> Ask my AI</button>
      {open && (
        <div className="ai card" role="dialog" aria-label="Ask Khanh's AI">
          <div className="hd"><b style={{ font: "600 15px 'Space Grotesk'" }}><i className="fa-solid fa-robot" style={{ color: 'var(--lime)' }} /> Ask Khanh's AI</b><button className="hbtn" onClick={() => setOpen(false)} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>
          <div className="bd" ref={bd}>
            {msgs.map(([w, t], i) => <div key={i} className={'m ' + w}>{t}</div>)}
            {busy && <div className="m b">…</div>}
          </div>
          {msgs.length < 3 && <div className="qs">{QUICK.map((q) => <button key={q} onClick={() => ask(q)}>{q}</button>)}</div>}
          <form onSubmit={(e) => { e.preventDefault(); ask(text) }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about Khanh or his projects" maxLength={300} aria-label="Your question" />
            <button aria-label="Send" disabled={busy}><i className="fa-solid fa-arrow-up" /></button>
          </form>
        </div>
      )}
    </>
  )
}
