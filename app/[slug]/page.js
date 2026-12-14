import { notFound } from 'next/navigation'
import { projects } from '@/content/site'
import { getProject } from '@/lib/projects'
import Logo from '@/components/Logo'
import { ShotSlider, PhoneChat, CopyButton } from '@/components/Widgets'
import { projectStatus } from '@/lib/live'

export const dynamicParams = true
export const revalidate = 60
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })) }

export async function generateMetadata({ params }) {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) return {}
  return { title: p.name, description: `${p.tagline} ${p.desc}`, openGraph: { title: `${p.name} · by Khanh`, description: p.tagline } }
}

export default async function ProjectPage({ params }) {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) notFound()
  const status = p.url ? await projectStatus(p.url) : 'unknown'
  const features = p.features || [], roadmap = p.roadmap || [], contracts = p.contracts || [], links = p.links || []
  const about = (p.about || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)
  const chat = p.chat?.length ? p.chat : [['u', '/start'], ['b', `Welcome to ${p.name}! Pick an option:`, ['Start', 'Help']]]
  const steps = [
    ['Open the bot', <>Tap <code>@{p.bot}</code> or the button below to open it in Telegram.</>],
    ['Press Start', <>Send <code>/start</code> to begin.</>],
    ['Pick an option', 'Use the menu buttons under the message.'],
    ['Get alerts', 'Turn on alerts to get updates right in Telegram.'],
  ]
  return (
    <div className="wrap" style={{ '--c': p.color }}>
      <a className="back" href="/#projects"><i className="fa-solid fa-arrow-left" /> All projects</a>
      <div className="pphero">
        <div className="rv">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Logo name={p.logo} src={p.logoImg} label={p.name} /><span className={'st ' + p.status}>{p.statusLabel}</span>{p.chain && <span className="chip">{p.chain}</span>}
            <span className={'pst ' + status} style={{ margin: 0 }}><i />{status}</span>
          </div>
          <h1>{p.name}</h1>
          <p className="tagl">{p.tagline}</p>
          <p style={{ color: 'var(--mute)', margin: '0 0 24px' }}>{p.desc}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
            {p.url && <a className="btn pri" style={{ background: p.color, borderColor: p.color }} href={p.url} target="_blank" rel="noopener">Open {p.name} <i className="fa-solid fa-arrow-up-right-from-square" /></a>}
            {p.bot && <a className="btn" href={`https://t.me/${p.bot}`} target="_blank" rel="noopener"><i className="fa-brands fa-telegram" /> @{p.bot}</a>}
          </div>
          <div className="lk">{links.map(([i, u]) => <a key={u} href={u} target="_blank" rel="noopener" title={u} aria-label={u}><i className={i} /></a>)}</div>
        </div>
        <div className="rv"><ShotSlider name={p.name} color={p.color} shots={p.screenshots || []} /></div>
      </div>

      {about.length > 0 && (
        <section className="sec" style={{ paddingTop: 70 }}>
          <div className="pabout card rv"><h2>About {p.name}</h2>{about.map((t, i) => <p key={i}>{t}</p>)}</div>
        </section>
      )}

      {(p.screenshots || []).length > 1 && (
        <section className="sec" style={{ paddingTop: 70 }}>
          <h2 className="rv">Screenshots</h2>
          <div className="pshots">{p.screenshots.map((s, i) => <a key={s} href={s} target="_blank" rel="noopener" className="rv"><img src={s} alt={`${p.name} screenshot ${i + 1}`} loading="lazy" /></a>)}</div>
        </section>
      )}

      {features.length > 0 && (
        <section className="sec" style={{ paddingTop: 70 }}>
          <h2 className="rv">Key features</h2>
          <p className="sub rv">What {p.name} does.</p>
          <div className="pg3">{features.map(([i, t, d]) => <div key={t} className="card feat rv"><i className={i || 'fa-solid fa-star'} /><h3>{t}</h3><p>{d}</p></div>)}</div>
        </section>
      )}

      {p.bot && (
      <section className="sec">
        <div className="bot2">
          <div className="rv">
            <h2>How to use the bot</h2>
            <p className="sub">@{p.bot} on Telegram. Four steps and you’re in.</p>
            <div className="steps">{steps.map(([t, d], i) => <div key={t} className="card"><span className="n">0{i + 1}</span><div><b>{t}</b><br /><span style={{ color: 'var(--mute)' }}>{d}</span></div></div>)}</div>
            <a className="btn pri" style={{ marginTop: 18, background: p.color, borderColor: p.color }} href={`https://t.me/${p.bot}`} target="_blank" rel="noopener"><i className="fa-brands fa-telegram" /> Open @{p.bot}</a>
          </div>
          <div className="iph rv">
            <span className="sb" style={{ left: -3, top: 110, height: 26 }} /><span className="sb" style={{ left: -3, top: 160, height: 50 }} /><span className="sb" style={{ left: -3, top: 220, height: 50 }} /><span className="sb" style={{ right: -3, top: 170, height: 80 }} />
            <div className="fr"><div className="scr">
              <div className="isl" />
              <div className="stb"><span>9:41</span><span><i className="fa-solid fa-signal" /><i className="fa-solid fa-wifi" /><i className="fa-solid fa-battery-full" /></span></div>
              <div className="tgh"><span className="bk"><i className="fa-solid fa-chevron-left" /></span><Logo name={p.logo} src={p.logoImg} label={p.name} className="av" /><div><b>{p.name}</b><small>bot · @{p.bot}</small></div><i className="fa-solid fa-ellipsis-vertical" style={{ marginLeft: 'auto', color: '#7F91A4' }} /></div>
              <PhoneChat chat={chat} />
              <div className="tgi"><i className="fa-solid fa-paperclip" /><div>Message</div><i className="fa-solid fa-microphone mic" /></div>
              <div className="hi" />
            </div></div>
          </div>
        </div>
      </section>
      )}

      {(roadmap.length > 0 || contracts.length > 0) && (
      <section className="sec">
        <div className="two" style={{ gap: 40 }}>
          {roadmap.length > 0 && <div className="rv">
            <h2 style={{ marginBottom: 24 }}>Roadmap</h2>
            <div className="rm">{roadmap.map(([s, t]) => <div key={t} className={'card ' + s}><span className="s"><i className={'fa-solid ' + (s === 'done' ? 'fa-check' : s === 'doing' ? 'fa-hammer' : 'fa-hourglass-half')} /></span><span>{t}</span></div>)}</div>
          </div>}
          {contracts.length > 0 && (
            <div className="rv">
              <h2 style={{ marginBottom: 24 }}>Verified contracts</h2>
              {contracts.map((c) => (
                <div key={c.address} className="card ca">
                  <code><b style={{ color: 'var(--ink)' }}>{c.label}</b><br />{c.address}</code>
                  {c.explorer && <a className="hbtn" href={c.explorer} target="_blank" rel="noopener" aria-label="Open in explorer"><i className="fa-solid fa-arrow-up-right-from-square" /></a>}
                  <CopyButton text={c.address} label="" done="Address copied" className="hbtn" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      )}
    </div>
  )
}
