'use client'
import { useEffect, useRef, useState } from 'react'
import { THEMES } from '@/content/themes'

// Theme button + menu. "Auto" follows the holiday calendar.
export default function ThemePicker({ variant = 'button' }) {
  const [st, setSt] = useState({ pick: 'auto', active: null, auto: null })
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    const on = (e) => setSt(e.detail)
    addEventListener('kh-theme-state', on)
    dispatchEvent(new Event('kh-theme-ask'))
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    addEventListener('pointerdown', out)
    return () => { removeEventListener('kh-theme-state', on); removeEventListener('pointerdown', out) }
  }, [])
  const choose = (k) => { dispatchEvent(new CustomEvent('kh-theme', { detail: k })); setOpen(false) }
  const cur = st.active ? THEMES[st.active] : null
  const label = cur ? `${cur.emoji} ${cur.name}` : 'Default'
  const opts = [['auto', '✨', 'Auto (holidays)'], ['none', '◼︎', 'Default'], ...Object.entries(THEMES).map(([k, t]) => [k, t.emoji, t.name])]

  return (
    <div className={'thp ' + (variant === 'row' ? 'throw' : variant)} ref={box}>
      <button type="button" className={variant === 'icon' ? 'hbtn' : variant === 'row' ? 'dr-row' : 'thp-btn'} onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label="Theme">
        {variant === 'icon' ? <i className="fa-solid fa-palette" />
          : variant === 'row' ? <><span><i className="fa-solid fa-palette" /> Theme</span><span className="thp-cur">{label} <i className="fa-solid fa-chevron-down" /></span></>
          : variant === 'ficon' ? <i className="fa-solid fa-palette" title={'Theme: ' + label} /> : <><i className="fa-solid fa-palette" /> Theme: {label}</>}
      </button>
      {open && (
        <div className="thp-menu" role="menu">
          {opts.map(([k, e, n]) => (
            <button key={k} role="menuitemradio" aria-checked={st.pick === k} className={st.pick === k ? 'on' : ''} onClick={() => choose(k)}>
              <span className="e">{e}</span><span className="n">{n}{k === 'auto' && st.auto ? ` · now ${THEMES[st.auto].name}` : ''}</span>{st.pick === k && <i className="fa-solid fa-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
