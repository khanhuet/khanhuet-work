'use client'
import { useEffect, useRef, useState } from 'react'
import { uploadImage } from './upload'
import { RESULTS } from '@/content/hackathons'

import { TOGETHER_NAMES } from '@/content/together'
const BLOG_CATS = ['Building', 'Lessons', 'ZeroBots', 'Alpha Radar', 'DogStarter', 'DogScreener', 'DogeOS', 'Life']
const SECTIONS = { blog: ['Blog', BLOG_CATS, '/blog/'], together: ['Together (crypto journal)', TOGETHER_NAMES, '/together/'], hackathon: ['Hackathon', ['Hackathon'], '/hackathon/'] }
const sectionOf = (c) => (c === 'Hackathon' ? 'hackathon' : TOGETHER_NAMES.includes(c) ? 'together' : 'blog')
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)

export default function BlogEditor({ post }) {
  const [p, setP] = useState(post)
  const [slugTouched, setSlugTouched] = useState(!!post.id)
  const [state, setState] = useState(post.id ? 'Saved' : 'Not saved yet')
  const [busy, setBusy] = useState('')
  const [toc, setToc] = useState([])
  const [words, setWords] = useState(0)
  const rte = useRef(null)
  const imgIn = useRef(null)

  const set = (k, v) => { setP((x) => ({ ...x, [k]: v })); setState('Unsaved changes') }
  const refresh = () => {
    const el = rte.current
    setToc([...el.querySelectorAll('h2')].map((h) => h.textContent))
    const t = el.innerText.trim(); setWords(t ? t.split(/\s+/).length : 0)
  }
  useEffect(() => { rte.current.innerHTML = post.html; refresh() }, [post.html])
  useEffect(() => {
    const warn = (e) => { if (state === 'Unsaved changes') { e.preventDefault(); e.returnValue = '' } }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [state])

  const cmd = (c) => {
    rte.current.focus()
    const block = (t) => document.execCommand('formatBlock', false, t)
    if (c === 'h2' || c === 'h3' || c === 'p') block(c)
    else if (c === 'quote') block('blockquote')
    else if (c === 'code') block('pre')
    else if (c === 'ul') document.execCommand('insertUnorderedList')
    else if (c === 'ol') document.execCommand('insertOrderedList')
    else if (c === 'link') { const u = prompt('Link URL (https://…)'); if (u && /^https?:\/\//.test(u)) document.execCommand('createLink', false, u) }
    else if (c === 'img') return imgIn.current.click()
    else if (c === 'hr') document.execCommand('insertHorizontalRule')
    else document.execCommand(c)
    setState('Unsaved changes'); refresh()
  }

  const insertImage = async (file) => {
    try {
      setBusy('Uploading image…')
      const url = await uploadImage(file, { maxW: 1600 })
      rte.current.focus()
      document.execCommand('insertHTML', false, `<img src="${url}" alt=""><p></p>`)
      setState('Unsaved changes'); refresh()
    } catch (e) { alert(e.message) }
    setBusy('')
  }

  const setCover = async (file) => {
    try { setBusy('Uploading cover…'); set('cover', await uploadImage(file, { ratio: 16 / 9, maxW: 1600 })) } catch (e) { alert(e.message) }
    setBusy('')
  }

  const save = async (status) => {
    if (!p.title.trim()) return alert('Please add a title first.')
    setBusy(status === 'published' ? 'Publishing…' : 'Saving…')
    const body = { ...p, status, html: rte.current.innerHTML, slug: p.slug || slugify(p.title) }
    const r = await fetch('/api/admin/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const j = await r.json()
    setBusy('')
    if (!r.ok) return alert(j.error)
    setP((x) => ({ ...x, id: j.id, slug: j.slug, status: j.status }))
    setState(status === 'published' ? 'Published' : 'Draft saved')
    if (!post.id) history.replaceState(null, '', `/admin/blog/${j.id}`)
  }

  const del = async () => {
    if (!p.id || !confirm('Delete this post for good?')) return
    await fetch('/api/admin/posts?id=' + p.id, { method: 'DELETE' })
    location.href = '/admin'
  }

  const TB = [['h2', 'H2', 'Section heading'], ['h3', 'H3', 'Sub heading'], ['p', '¶', 'Normal text'], '|', ['bold', <b key="b">B</b>, 'Bold'], ['italic', <i key="i">I</i>, 'Italic'], ['underline', <u key="u">U</u>, 'Underline'], ['link', <i key="l" className="fa-solid fa-link" />, 'Link'], '|',
    ['ul', <i key="ul" className="fa-solid fa-list-ul" />, 'Bullet list'], ['ol', <i key="ol" className="fa-solid fa-list-ol" />, 'Numbered list'], ['quote', <i key="q" className="fa-solid fa-quote-left" />, 'Quote'], ['code', <i key="c" className="fa-solid fa-code" />, 'Code'], ['img', <i key="im" className="fa-regular fa-image" />, 'Insert image'], ['hr', '—', 'Divider'], '|',
    ['undo', <i key="un" className="fa-solid fa-rotate-left" />, 'Undo'], ['redo', <i key="re" className="fa-solid fa-rotate-right" />, 'Redo']]

  return (
    <>
      <div className="ed-top">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <a className="back" href="/admin" style={{ margin: 0 }}><i className="fa-solid fa-arrow-left" /> Admin</a>
          <span className="chip">{busy || state}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {p.id && p.status === 'published' && <a className="btn" href={`/blog/${p.slug}`} target="_blank"><i className="fa-regular fa-eye" /> View</a>}
          <button className="btn" onClick={() => save('draft')} disabled={!!busy}><i className="fa-regular fa-floppy-disk" /> {p.status === 'published' ? 'Unpublish' : 'Save draft'}</button>
          <button className="btn pri" onClick={() => save('published')} disabled={!!busy}><i className="fa-solid fa-paper-plane" /> {p.status === 'published' ? 'Update' : 'Publish'}</button>
        </div>
      </div>
      <div className="ed">
        <div className="card main">
          <label className="drop" onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('over') }} onDragLeave={(e) => e.currentTarget.classList.remove('over')} onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('over'); e.dataTransfer.files[0] && setCover(e.dataTransfer.files[0]) }}>
            <input type="file" accept="image/*" aria-label="Cover image" onChange={(e) => e.target.files[0] && setCover(e.target.files[0])} />
            {p.cover ? <img src={p.cover} alt="Cover" /> : <span><i className="fa-regular fa-image" style={{ fontSize: 28, display: 'block', marginBottom: 8 }} /><b style={{ color: 'var(--ink)' }}>Add cover image</b><br />Drag a photo here or click. Cropped to 16:9 automatically.</span>}
          </label>
          {p.cover && <button className="btn" style={{ justifySelf: 'start' }} onClick={() => set('cover', '')}>Remove cover</button>}
          <input className="ttl" value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} placeholder="Post title" aria-label="Title" />
          <input className="ex" value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} placeholder="One-line summary shown on the blog list" aria-label="Summary" maxLength={300} />
          <div className="tb" role="toolbar" aria-label="Formatting">
            {TB.map((t, i) => t === '|' ? <span key={i} className="sep" /> : <button key={t[0]} type="button" title={t[2]} aria-label={t[2]} onMouseDown={(e) => { e.preventDefault(); cmd(t[0]) }}>{t[1]}</button>)}
          </div>
          <input ref={imgIn} type="file" accept="image/*" hidden onChange={(e) => { e.target.files[0] && insertImage(e.target.files[0]); e.target.value = '' }} />
          <div ref={rte} className="rte prose" contentEditable suppressContentEditableWarning onInput={() => { setState('Unsaved changes'); refresh() }} aria-label="Post content" />
        </div>
        <aside className="side">
          <div className="card">
            <h4>Post settings</h4>
            <label className="lbl">Section<select value={sectionOf(p.category)} onChange={(e) => set('category', SECTIONS[e.target.value][1][0])} style={{ marginTop: 6 }}>{Object.entries(SECTIONS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></label>
            {sectionOf(p.category) !== 'hackathon' && <label className="lbl">Category<select value={p.category} onChange={(e) => set('category', e.target.value)} style={{ marginTop: 6 }}>{SECTIONS[sectionOf(p.category)][1].map((c) => <option key={c}>{c}</option>)}</select></label>}
            {p.category === 'Hackathon' && <>
              <label className="lbl">Hackathon name<input value={p.event || ''} onChange={(e) => set('event', e.target.value)} placeholder="Binance Wallet × BNB Chain Agent ID Hackathon" style={{ marginTop: 6 }} /></label>
              <label className="lbl">Result<select value={p.result || 'building'} onChange={(e) => set('result', e.target.value)} style={{ marginTop: 6 }}>{Object.entries(RESULTS).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}</select></label>
            </>}
            <label className="lbl">Tags<input value={p.tags} onChange={(e) => set('tags', e.target.value)} placeholder="ai, bnb, telegram" style={{ marginTop: 6 }} /></label>
            <label className="lbl">URL<div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}><span className="upd">{SECTIONS[sectionOf(p.category)][2]}</span><input value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)) }} /></div></label>
          </div>
          <div className="card"><h4>Table of contents</h4>
            <div style={{ display: 'grid', gap: 4, fontSize: 14, color: '#C9D0D9' }}>{toc.length ? toc.map((t, i) => <span key={i}>{i + 1}. {t}</span>) : <span className="upd">Add an H2 heading</span>}</div>
          </div>
          <div className="card"><h4>Stats</h4><div className="stt"><span>Words</span><span>{words}</span></div><div className="stt"><span>Reading time</span><span>{Math.max(1, Math.round(words / 220))} min</span></div></div>
          {p.id && <button className="btn danger" onClick={del}><i className="fa-solid fa-trash" /> Delete post</button>}
        </aside>
      </div>
    </>
  )
}
