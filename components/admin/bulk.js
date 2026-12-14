'use client'
import { useState } from 'react'

// Tick boxes + a bar to act on many rows at once
export function useSel() {
  const [sel, setSel] = useState([])
  const has = (id) => sel.includes(id)
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const all = (ids) => setSel((s) => (ids.length && ids.every((x) => s.includes(x)) ? [] : ids))
  return { sel, has, toggle, all, clear: () => setSel([]) }
}
export function BulkBar({ s, ids, actions }) {
  if (!ids.length) return null
  const allOn = ids.every((x) => s.has(x))
  return (
    <div className={'ad-bulk' + (s.sel.length ? ' on' : '')}>
      <label className="ad-ck"><input type="checkbox" checked={allOn} onChange={() => s.all(ids)} /><span /></label>
      <b>{s.sel.length ? `${s.sel.length} selected` : 'Select all'}</b>
      {s.sel.length > 0 && <div className="ad-bulk-a">{actions.map(([ic, label, fn, danger]) => <button key={label} className={'btn' + (danger ? ' danger' : '')} onClick={() => fn(s.sel)}><i className={ic} /> {label}</button>)}<button className="btn ghost" onClick={s.clear}>Clear</button></div>}
    </div>
  )
}
export const Check = ({ s, id }) => <label className="ad-ck" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={s.has(id)} onChange={() => s.toggle(id)} /><span /></label>

export const pinFirst = (l) => [...l.filter((x) => x.pinned), ...l.filter((x) => !x.pinned)]
