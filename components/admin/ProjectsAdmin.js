'use client'
import { useState } from 'react'
import Logo from '@/components/Logo'
import { uploadPic } from './upload'
import { useSel, BulkBar, Check, pinFirst } from './bulk'

// Admin → Projects: order, show/hide, edit the 4 built-in projects, add new ones.
const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}
const STATUS = [['live', 'Live'], ['test', 'Testnet'], ['soon', 'Building']]
const linkIcon = (u) => {
  const h = (() => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } })()
  const m = { 'x.com': 'fa-brands fa-x-twitter', 'twitter.com': 'fa-brands fa-x-twitter', 't.me': 'fa-brands fa-telegram', 'discord.gg': 'fa-brands fa-discord', 'discord.com': 'fa-brands fa-discord', 'github.com': 'fa-brands fa-github', 'youtube.com': 'fa-brands fa-youtube', 'tiktok.com': 'fa-brands fa-tiktok', 'medium.com': 'fa-brands fa-medium', 'instagram.com': 'fa-brands fa-instagram', 'facebook.com': 'fa-brands fa-facebook' }
  return m[h] || (h.endsWith('medium.com') ? 'fa-brands fa-medium' : 'fa-solid fa-globe')
}

export default function ProjectsAdmin({ initial, run, onOpenChange }) {
  const [list, setList] = useState(initial)
  const [open, setOpen] = useState(null)
  const [nw, setNw] = useState(null)
  const s = useSel()
  const pin = (p) => run(async () => { await json('/api/admin/projects', 'PATCH', { slug: p.slug, pinned: !p.pinned }); setList((l) => pinFirst(l.map((x) => (x.slug === p.slug ? { ...x, pinned: !p.pinned } : x)))) }, p.pinned ? 'Unpinned' : 'Pinned to the top')
  const bulk = (slugs, change, ok) => run(async () => { for (const slug of slugs) await json('/api/admin/projects', 'PATCH', { slug, ...change }); setList((l) => pinFirst(l.map((x) => (slugs.includes(x.slug) ? { ...x, ...change } : x)))); s.clear() }, ok)
  const go = (slug) => { setOpen(slug); onOpenChange?.(!!slug); window.scrollTo(0, 0) }

  const move = (p, d) => run(async () => {
    await json('/api/admin/projects', 'PATCH', { slug: p.slug, move: d })
    setList((l) => { const a = [...l], i = a.indexOf(p), j = i + d; if (j < 0 || j >= a.length) return l; [a[i], a[j]] = [a[j], a[i]]; return a })
  })
  const hide = (p) => run(async () => { await json('/api/admin/projects', 'PATCH', { slug: p.slug, hidden: !p.hidden }); setList((l) => l.map((x) => (x.slug === p.slug ? { ...x, hidden: !p.hidden } : x))) }, p.hidden ? 'Now visible' : 'Hidden')
  const del = (p) => confirm(p.custom ? `Delete ${p.name}?` : `Undo all your changes to ${p.name}? (The project stays.)`) && run(async () => {
    await json('/api/admin/projects?slug=' + p.slug, 'DELETE')
    if (p.custom) setList((l) => l.filter((x) => x.slug !== p.slug)); else location.reload()
  }, p.custom ? 'Project deleted' : 'Back to the original')
  const create = (e) => { e.preventDefault(); const f = new FormData(e.target); run(async () => {
    const r = await json('/api/admin/projects', 'POST', { name: f.get('name'), slug: f.get('slug') })
    const p = { slug: r.slug, name: f.get('name') || r.slug, custom: true, hidden: true, status: 'soon', statusLabel: 'Building', color: '#C6FF3D', chips: [], features: [], links: [], roadmap: [], screenshots: [], contracts: [], about: '', tagline: '', desc: '', chain: '', url: '', bot: '' }
    setList((l) => [...l, p]); setNw(null); go(p.slug)
  }, 'Project created') }

  const cur = list.find((p) => p.slug === open)
  if (cur) return <Editor p={cur} run={run} back={() => go(null)} onSaved={(np) => setList((l) => l.map((x) => (x.slug === np.slug ? np : x)))} />

  return (
    <>
      <div className="ad-hd"><div><h1>Projects</h1><p>“What I’m building” on the home page and each project’s own page. Pinned projects come first. Tick boxes to pin or hide several at once.</p></div>
        <button className="btn pri" onClick={() => setNw(nw ? null : {})}><i className={'fa-solid ' + (nw ? 'fa-xmark' : 'fa-plus')} /> {nw ? 'Close' : 'New project'}</button></div>
      {nw && (
        <form className="ad-card ad-form" onSubmit={create}>
          <label>Name<input name="name" required placeholder="e.g. TaskBots" /></label>
          <label>Page link<div className="pj-slug"><span>khanhuet.work/</span><input name="slug" required placeholder="taskbots" pattern="[a-zA-Z0-9-]+" /></div></label>
          <p className="note full">A new project starts hidden. Fill in its details, then press 👁 to show it.</p>
          <div className="full"><button className="btn pri"><i className="fa-solid fa-plus" /> Create</button></div>
        </form>
      )}
      <div className="ad-list">
        <BulkBar s={s} ids={list.map((p) => p.slug)} actions={[
          ['fa-solid fa-thumbtack', 'Pin', (ids) => bulk(ids, { pinned: true }, 'Pinned to the top')],
          ['fa-solid fa-thumbtack-slash', 'Unpin', (ids) => bulk(ids, { pinned: false }, 'Unpinned')],
          ['fa-regular fa-eye', 'Show', (ids) => bulk(ids, { hidden: false }, 'Shown')],
          ['fa-regular fa-eye-slash', 'Hide', (ids) => bulk(ids, { hidden: true }, 'Hidden')],
        ]} />
        {list.map((p, i) => (
          <div key={p.slug} className={'ad-row pj-row' + (p.hidden ? ' is-hidden' : '') + (s.has(p.slug) ? ' is-sel' : '')}>
            <Check s={s} id={p.slug} />
            <Logo name={p.logo} src={p.logoImg} label={p.name} className="logo pj-lg" />
            <div className="ad-main"><b>{p.name}</b><div className="ad-meta"><span className={'st ' + p.status}>{p.statusLabel}</span>{p.pinned && <span className="ad-pill pin"><i className="fa-solid fa-thumbtack" /> Pinned</span>}{p.hidden && <span className="ad-pill hid">Hidden</span>}<span>khanhuet.work/{p.slug}</span></div></div>
            <div className="ad-act">
              <button className={'ad-ib pin' + (p.pinned ? ' on' : '')} onClick={() => pin(p)} title={p.pinned ? 'Pinned: click to unpin' : 'Pin to the top'}><i className="fa-solid fa-thumbtack" /></button>
              <button className="ad-ib" disabled={i === 0} onClick={() => move(p, -1)} title="Move up"><i className="fa-solid fa-arrow-up" /></button>
              <button className="ad-ib" disabled={i === list.length - 1} onClick={() => move(p, 1)} title="Move down"><i className="fa-solid fa-arrow-down" /></button>
              <button className="ad-ib" onClick={() => hide(p)} title="Show / hide"><i className={'fa-regular ' + (p.hidden ? 'fa-eye-slash' : 'fa-eye')} /></button>
              <button className="ad-ib" onClick={() => go(p.slug)} title="Edit"><i className="fa-solid fa-pen" /></button>
              <button className="ad-ib danger" onClick={() => del(p)} title={p.custom ? 'Delete' : 'Undo my changes'}><i className={'fa-solid ' + (p.custom ? 'fa-trash-can' : 'fa-rotate-left')} /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function Editor({ p, run, back, onSaved }) {
  const [f, setF] = useState(() => ({
    name: p.name || '', status: p.status || 'soon', statusLabel: p.statusLabel || '', chain: p.chain || '', url: p.url || '', bot: p.bot || '', color: p.color || '#C6FF3D',
    tagline: p.tagline || '', desc: p.desc || '', chips: (p.chips || []).join(', '), logoImg: p.logoImg || '', screenshots: p.screenshots || [], about: p.about || '',
    features: (p.features || []).map(([i, t, d]) => ({ i, t, d })), links: (p.links || []).map(([, u]) => u).join('\n'),
    roadmap: (p.roadmap || []).map(([s, t]) => ({ s, t })), contracts: p.contracts || [],
  }))
  const [busy, setBusy] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const upLogo = async (file) => { setBusy('logo'); try { const u = await uploadPic(file, { maxW: 512, square: true }); setF((x) => ({ ...x, logoImg: u })) } catch (e) { alert(e.message) } setBusy('') }
  const upShots = async (files) => { setBusy('shots'); for (const file of [...files].slice(0, 12)) { try { const u = await uploadPic(file, { maxW: 1800 }); setF((x) => ({ ...x, screenshots: [...x.screenshots, u].slice(0, 12) })) } catch (e) { alert(e.message) } } setBusy('') }
  const mv = (k, i, d) => setF((x) => { const a = [...x[k]], j = i + d; if (j < 0 || j >= a.length) return x; [a[i], a[j]] = [a[j], a[i]]; return { ...x, [k]: a } })
  const rm = (k, i) => setF((x) => ({ ...x, [k]: x[k].filter((_, n) => n !== i) }))
  const row = (k, i, key) => (e) => setF((x) => ({ ...x, [k]: x[k].map((r, n) => (n === i ? { ...r, [key]: e.target.value } : r)) }))

  const save = () => run(async () => {
    const data = {
      name: f.name.trim(), status: f.status, statusLabel: f.statusLabel.trim() || STATUS.find(([k]) => k === f.status)[1], chain: f.chain.trim(), url: f.url.trim(),
      bot: f.bot.trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//, ''), color: f.color, tagline: f.tagline.trim(), desc: f.desc.trim(),
      chips: f.chips.split(',').map((x) => x.trim()).filter(Boolean), logoImg: f.logoImg, screenshots: f.screenshots, about: f.about.trim(),
      features: f.features.filter((x) => x.t.trim()).map((x) => [x.i || 'fa-solid fa-star', x.t.trim(), x.d.trim()]),
      links: f.links.split('\n').map((x) => x.trim()).filter((x) => /^https?:\/\//.test(x)).map((u) => [linkIcon(u), u]),
      roadmap: f.roadmap.filter((x) => x.t.trim()).map((x) => [x.s, x.t.trim()]),
      contracts: f.contracts.filter((c) => c.address?.trim()).map((c) => ({ label: (c.label || 'Contract').trim(), address: c.address.trim(), explorer: (c.explorer || '').trim() })),
    }
    await json('/api/admin/projects', 'PATCH', { slug: p.slug, data })
    onSaved({ ...p, ...data })
  }, 'Saved. The site updates within a minute.')

  return (
    <>
      <div className="ad-hd">
        <div><button className="ad-link" style={{ paddingLeft: 0 }} onClick={back}><i className="fa-solid fa-arrow-left" /> All projects</button><h1>{f.name || p.slug}</h1><p>khanhuet.work/{p.slug}</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><a className="btn" href={'/' + p.slug} target="_blank">View page</a><button className="btn pri" onClick={save} disabled={!!busy}><i className="fa-solid fa-check" /> Save</button></div>
      </div>

      <div className="ad-card ad-form pj-ed">
        <h3 className="full">Card on the home page</h3>
        <div className="full pj-logo">
          <Logo name={p.logo} src={f.logoImg} label={f.name} className="logo" />
          <div>
            <b>Logo</b><small>{f.logoImg ? 'Your picture' : p.logo ? 'Built-in pixel logo' : 'First letter of the name'} · square, at least 256px</small>
            <div className="pj-btns">
              <label className="btn">{busy === 'logo' ? <><i className="fa-solid fa-spinner fa-spin" /> Uploading…</> : <><i className="fa-solid fa-upload" /> Upload logo</>}<input type="file" accept="image/*" hidden onChange={(e) => { e.target.files[0] && upLogo(e.target.files[0]); e.target.value = '' }} /></label>
              {f.logoImg && <button className="btn" onClick={() => setF({ ...f, logoImg: '' })}>Use {p.logo ? 'built-in logo' : 'letter'}</button>}
            </div>
          </div>
        </div>
        <label>Name<input value={f.name} onChange={set('name')} /></label>
        <label>Colour<div className="pj-col"><input type="color" value={f.color} onChange={set('color')} /><input value={f.color} onChange={set('color')} /></div></label>
        <label>Status<select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, statusLabel: STATUS.find(([k]) => k === e.target.value)[1] })}>{STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>Status text<input value={f.statusLabel} onChange={set('statusLabel')} placeholder="e.g. Live · Mainnet" /></label>
        <label className="full">Short description (on the card)<textarea rows={2} value={f.desc} onChange={set('desc')} /></label>
        <label className="full">Tags, separated by commas<input value={f.chips} onChange={set('chips')} placeholder="BNB Chain, Quests, AI" /></label>

        <h3 className="full">Project page</h3>
        <label>Website<input value={f.url} onChange={set('url')} placeholder="https://…" /></label>
        <label>Telegram bot<input value={f.bot} onChange={set('bot')} placeholder="zero_bots_bot (leave empty if none)" /></label>
        <label>Chain<input value={f.chain} onChange={set('chain')} placeholder="BNB Chain" /></label>
        <label>Tagline<input value={f.tagline} onChange={set('tagline')} placeholder="One short line" /></label>
        <label className="full">About (longer text · leave an empty line between paragraphs)<textarea rows={6} value={f.about} onChange={set('about')} placeholder="What it is, who it's for, what's new…" /></label>

        <div className="full">
          <b className="pj-sub">Screenshots <small>{f.screenshots.length}/12 · the first one shows at the top of the page</small></b>
          <div className="pj-shots">
            {f.screenshots.map((s, i) => (
              <div key={s} className="pj-shot"><img src={s} alt="" />
                <div className="jy-act"><button className="ad-ib" onClick={() => mv('screenshots', i, -1)} title="Move left"><i className="fa-solid fa-arrow-left" /></button><button className="ad-ib danger" onClick={() => rm('screenshots', i)} title="Remove"><i className="fa-regular fa-trash-can" /></button></div>
              </div>
            ))}
            {f.screenshots.length < 12 && <label className="jy-add">{busy === 'shots' ? <><i className="fa-solid fa-spinner fa-spin" /><span>Uploading…</span></> : <><i className="fa-solid fa-plus" /><span>Add screenshots</span></>}<input type="file" accept="image/*" multiple hidden onChange={(e) => { e.target.files.length && upShots(e.target.files); e.target.value = '' }} /></label>}
          </div>
        </div>

        <div className="full">
          <b className="pj-sub">Key features</b>
          {f.features.map((x, i) => (
            <div key={i} className="pj-rowin"><input value={x.t} onChange={row('features', i, 't')} placeholder="Title" /><input value={x.d} onChange={row('features', i, 'd')} placeholder="One line about it" /><button className="ad-ib danger" onClick={() => rm('features', i)} title="Remove"><i className="fa-solid fa-xmark" /></button></div>
          ))}
          <button className="btn" onClick={() => setF({ ...f, features: [...f.features, { i: 'fa-solid fa-star', t: '', d: '' }] })}><i className="fa-solid fa-plus" /> Add feature</button>
        </div>

        <div className="full">
          <b className="pj-sub">Roadmap</b>
          {f.roadmap.map((x, i) => (
            <div key={i} className="pj-rowin rm3"><select value={x.s} onChange={row('roadmap', i, 's')}><option value="done">Done</option><option value="doing">Doing</option><option value="next">Next</option></select><input value={x.t} onChange={row('roadmap', i, 't')} placeholder="Step" /><button className="ad-ib danger" onClick={() => rm('roadmap', i)} title="Remove"><i className="fa-solid fa-xmark" /></button></div>
          ))}
          <button className="btn" onClick={() => setF({ ...f, roadmap: [...f.roadmap, { s: 'next', t: '' }] })}><i className="fa-solid fa-plus" /> Add step</button>
        </div>

        <label className="full">Links (one per line: website, X, Telegram, Discord, GitHub…)<textarea rows={6} value={f.links} onChange={set('links')} placeholder={'https://x.com/…\nhttps://t.me/…'} /></label>

        <div className="full">
          <b className="pj-sub">Verified contracts</b>
          {f.contracts.map((c, i) => (
            <div key={i} className="pj-rowin ct3"><input value={c.label || ''} onChange={row('contracts', i, 'label')} placeholder="Name" /><input value={c.address || ''} onChange={row('contracts', i, 'address')} placeholder="0x…" /><input value={c.explorer || ''} onChange={row('contracts', i, 'explorer')} placeholder="Explorer link (optional)" /><button className="ad-ib danger" onClick={() => rm('contracts', i)} title="Remove"><i className="fa-solid fa-xmark" /></button></div>
          ))}
          <button className="btn" onClick={() => setF({ ...f, contracts: [...f.contracts, { label: '', address: '', explorer: '' }] })}><i className="fa-solid fa-plus" /> Add contract</button>
        </div>
        <div className="full"><button className="btn pri" onClick={save} disabled={!!busy}><i className="fa-solid fa-check" /> Save</button></div>
      </div>
    </>
  )
}
