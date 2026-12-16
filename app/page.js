import QRCode from 'qrcode'
import { builtLogos } from '@/content/builtLogos'
import { getProjects } from '@/lib/projects'
import { botsAlive } from '@/lib/live'
import { site, socials, milestones, journey, now, shortLinks, featuredXPosts } from '@/content/site'
import { PhotoSlider, Typing, Clock } from '@/components/Hero'
import { SocialTile, CopyButton, SaveContact, ShareSite, WorkForm, Newsletter, GmWall } from '@/components/Widgets'
import VnMap from '@/components/VnMap'
import Icon from '@/components/Icon'
import Logo from '@/components/Logo'
import { safeQuery } from '@/lib/db'
import { projectStatus, githubCalendar, latestVideo, liveNumbers } from '@/lib/live'
import LiveStats from '@/components/LiveStats'
import HackCard, { HackSlot } from '@/components/HackCard'
import { allHackathons } from '@/lib/hackathons'
import { getTrips } from '@/lib/trips'
import { HACKATHON_SLOTS } from '@/content/hackathons'

export const revalidate = 60

const SL_ICON = { x: 'fa-brands fa-x-twitter', tg: 'fa-brands fa-telegram', gh: 'fa-brands fa-github', yt: 'fa-brands fa-youtube', in: 'fa-brands fa-linkedin-in', zalo: 'fa-solid fa-comment-dots', binance: 'fa-solid fa-coins', ig: 'fa-brands fa-instagram' }
const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const SL_NAME = { x: 'X', tg: 'Telegram', gh: 'GitHub', yt: 'YouTube', in: 'LinkedIn', ig: 'Instagram', zalo: 'Zalo', binance: 'Binance' }

export default async function Home() {
  const projects = await getProjects()
  const bots = [...new Set(projects.map((p) => p.bot).filter(Boolean))]
  const botsUp = await botsAlive(bots)
  const [statuses, gh, video, xposts, gms, qr, heroRows, live, hacks, trips, jRows] = await Promise.all([
    Promise.all(projects.map((p) => projectStatus(p.url))),
    githubCalendar(site.githubUser),
    latestVideo(),
    safeQuery((db) => db`SELECT * FROM x_posts WHERE NOT COALESCE(hidden, false) ORDER BY COALESCE(pinned, false) DESC, sort DESC, id DESC LIMIT 4`),
    safeQuery((db) => db`SELECT id, address, message, created_at FROM gm ORDER BY id DESC LIMIT 30`),
    QRCode.toString(site.url, { type: 'svg', margin: 0, errorCorrectionLevel: 'H', color: { dark: '#0A0C0F', light: '#FFFFFF' } }),
    safeQuery((db) => db`SELECT url FROM hero_photos ORDER BY position, id LIMIT 5`),
    liveNumbers(),
    allHackathons(),
    getTrips({ photos: false }),
    safeQuery((db) => db`SELECT step, url FROM journey_photos ORDER BY sort, id`),
  ])
  // Journey photos added in admin win over the ones listed in content/site.js
  const steps = journey.map((j) => { const db = jRows.filter((r) => r.step === j.year).map((r) => r.url); return db.length ? { ...j, photos: db } : j })
  const photos = heroRows.length ? heroRows.map((r) => r.url) : site.portraits
  const xs = xposts.length ? xposts : featuredXPosts.map((x, i) => ({ ...x, id: 'f' + i }))
  const maxGh = gh ? Math.max(1, ...gh.weeks.flat()) : 1
  const ghColor = (v) => (v === 0 ? '#161B22' : v / maxGh > 0.66 ? 'var(--lime)' : v / maxGh > 0.33 ? 'color-mix(in srgb,var(--lime) 60%,#161B22)' : 'color-mix(in srgb,var(--lime) 30%,#161B22)')

  return (
    <>
      {/* HERO */}
      <section className="wrap hero" id="top">
        <div className="rv">
          <span className="live"><span className="dot" />Currently building: <b style={{ color: 'var(--ink)' }}>{site.currentlyBuilding}</b></span>
          <h1>Hi, I&apos;m Khanh.<br />I build <em>on-chain</em><br />things people use.</h1>
          <Typing />
          <div className="cta">
            <a className="btn pri" href="https://x.com/0xKevin42069" target="_blank" rel="noopener"><i className="fa-brands fa-x-twitter" /> Follow on X</a>
            <a className="btn cta-pj" href="#projects"><span className="cta-l">See my projects</span><span className="cta-s">Projects</span></a>
            <a className="btn cta-ct" href="#contact" aria-label="Contact"><i className="fa-regular fa-envelope" /><span> Contact</span></a>
          </div>
          <div className="meta">
            <span><i className="fa-solid fa-location-dot" /> {site.location}</span>
            <span><i className="fa-regular fa-clock" /> <Clock /> GMT+7</span>
            <span><i className="fa-solid fa-graduation-cap" /> {site.school}</span>
          </div>
        </div>
        <div className="rv"><PhotoSlider photos={photos} /></div>
      </section>
      <div className="wrap">
        <div className="bw rv">
          <span className="bw-t">Built with</span>
          <div className="bw-g">{site.builtWith.map(([t, k, sub]) => <div key={t} className="bw-i" style={{ '--bc': builtLogos[k].color }}><span className="bw-ic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: builtLogos[k].svg }} /><b>{t}</b><small>{sub}</small></div>)}</div>
        </div>
      </div>

      {/* LIVE STATS */}
      <section className="wrap" style={{ paddingTop: 56 }}>
        <LiveStats items={site.liveStats.items} initial={live} />
      </section>

      {/* ABOUT */}
      <section className="wrap sec" id="about">
        <h2 className="rv">From watching charts<br />to shipping products.</h2>
        <p className="sub rv">A short version of who I am, in numbers and words.</p>
        <div className="bento">
          <div className="card b-about rv">
            <h3>About me</h3>
            {site.about.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            <p style={{ margin: 0 }}>{site.aboutLast} <b style={{ color: 'var(--ink)' }}>{site.aboutStrong}</b></p>
          </div>
          {site.stats.map((s0) => { const s = s0.key === 'products' ? { ...s0, n: projects.length } : s0.key === 'bots' ? { ...s0, n: botsUp } : s0; return <div key={s.label} className="card stat rv"><b className="cnt" data-n={s.n} data-s={s.suffix || ''}>{s.n}{s.suffix}</b><span>{s.label}</span>{s.key === 'bots' && <small className="stat-live"><i /> live check</small>}</div> })}
          {gh ? (
            <div className="card wide rv"><span className="lbl"><i className="fa-brands fa-github" /> {gh.total} contributions in the last year</span>
              <div className="gh">{gh.weeks.flatMap((w, wi) => w.map((v, d) => <i key={wi + '-' + d} title={`${v} contributions`} style={{ background: ghColor(v) }} />))}</div></div>
          ) : (
            <a className="card wide rv" href={`https://github.com/${site.githubUser}`} target="_blank" rel="noopener" style={{ textDecoration: 'none' }}><span className="lbl"><i className="fa-brands fa-github" /> GitHub</span><p style={{ margin: '10px 0 0', color: '#C9D0D9' }}>See what I’m shipping on github.com/{site.githubUser}</p></a>
          )}
          <div className="card wide rv"><span className="lbl">Focus areas</span>
            <div className="chips" style={{ marginTop: 12 }}>{['Launchpads', 'Token screeners', 'Sybil resistance', 'AI agents', 'Binance Alpha', 'Telegram bots'].map((c) => <span key={c} className="chip">{c}</span>)}</div></div>
        </div>
      </section>

      {/* SOCIALS */}
      <section className="wrap sec" id="social">
        <h2 className="rv">Find me everywhere.</h2>
        <p className="sub rv">Follow, DM or just say hi.</p>
        <div className="soc">
          {socials.map((s) => (
            <SocialTile key={s.name} s={s}><Icon icon={s.icon} /><span className="t"><b>{s.name}</b><small>{s.handle}</small></span></SocialTile>
          ))}
        </div>
      </section>

      {/* LATEST */}
      <section className="wrap sec" id="latest">
        <h2 className="rv">Latest updates.</h2>
        <p className="sub rv">My newest posts on X and my latest video.</p>
        {xs.length > 0 ? (
          <div className="lt">
            {xs.map((x) => (
              <a key={x.id} className="card xp rv" href={x.url} target="_blank" rel="noopener">
                <div className="pic">
                  {x.image ? <img src={x.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="pic-ph"><i className="fa-brands fa-x-twitter" /></span>}
                  <span className="xbadge"><i className="fa-brands fa-x-twitter" /></span>
                </div>
                <div className="xb">
                  <div className="h"><img src={site.portraits[0]} alt="" /><div><b>{site.displayName} <i className="fa-solid fa-circle-check" style={{ color: '#1D9BF0', fontSize: 12 }} /></b><small>{x.posted || site.handle}</small></div></div>
                  <p>{x.text}</p>
                  <span className="f"><span>{site.handle}</span><span className="go">Read more <i className="fa-solid fa-arrow-right" /></span></span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <a className="card xp rv" href="https://x.com/0xKevin42069" target="_blank" rel="noopener" >
            <div className="h"><img src={site.portraits[0]} alt="" /><div><b>Khanh</b><small>{site.handle}</small></div><i className="fa-brands fa-x-twitter" /></div>
            <p>Follow me on X for daily build updates.</p>
            <div className="f"><span>x.com</span><span>Open X <i className="fa-solid fa-arrow-up-right-from-square" /></span></div>
          </a>
        )}
        {video ? (
          <a className="card yt rv" href={video.url} target="_blank" rel="noopener">
            <div className="th"><img src={video.thumb} alt="" loading="lazy" /><i className="fa-brands fa-youtube" /></div>
            <div className="t"><span className="lbl">Latest video · {video.published}</span><b>{video.title}</b><span style={{ color: 'var(--mute)' }}>@khanhuet97</span></div>
          </a>
        ) : (
          <a className="card row rv" href="https://www.youtube.com/@khanhuet97" target="_blank" rel="noopener" style={{ marginTop: 16, textDecoration: 'none' }}>
            <i className="fa-brands fa-youtube" style={{ fontSize: 34, color: '#FF3B3B' }} /><div className="grow"><b>Watch my videos on YouTube</b><br /><small className="upd">@khanhuet97</small></div><i className="fa-solid fa-arrow-up-right-from-square" />
          </a>
        )}
      </section>

      {/* PROJECTS */}
      <section className="wrap sec" id="projects">
        <h2 className="rv">What I&apos;m building.</h2>
        <p className="sub rv">{NUM[projects.length] || projects.length} products, each with its own page.</p>
        <div className="pgrid">
          {projects.map((p, i) => (
            <a key={p.slug} className="card pc rv" href={'/' + p.slug} style={{ '--c': p.color }}>
              <div className="top">
                <Logo name={p.logo} src={p.logoImg} label={p.name} />
                <div style={{ textAlign: 'right' }}><span className={'st ' + p.status}>{p.statusLabel}</span><div className={'pst ' + statuses[i]}><i />{statuses[i]}</div></div>
              </div>
              <h3>{p.name}</h3><p>{p.desc}</p>
              <div className="chips">{(p.chips || []).map((c) => <span key={c} className="chip">{c}</span>)}{p.bot && <span className="chip"><i className="fa-brands fa-telegram" /> @{p.bot}</span>}</div>
              <span className="go">Open project page <i className="fa-solid fa-arrow-right" /></span>
            </a>
          ))}
        </div>
      </section>

      {/* MILESTONES */}
      <section className="wrap sec" id="milestones">
        <h2 className="rv">Milestones.</h2>
        <p className="sub rv">Launches and events worth a badge.</p>
        <div className="ach">
          {milestones.map(([ic, t, d, when]) => <div key={t} className="card rv"><span className="ic"><i className={ic} /></span><b>{t}</b><span style={{ color: 'var(--mute)' }}>{d}</span><small>{when}</small></div>)}
        </div>
      </section>

      {/* HACKATHONS */}
      <section className="wrap sec" id="hackathons">
        <div className="sec-hd">
          <div><h2 className="rv">Hackathons.</h2><p className="sub rv">Built under a deadline. Every entry has its own build diary.</p></div>
          <a className="btn rv" href="/hackathon">All hackathons <i className="fa-solid fa-arrow-right" /></a>
        </div>
        <div className="ach hk-grid">
          {hacks.slice(0, HACKATHON_SLOTS).map((h) => <HackCard key={h.slug} h={h} />)}
          {Array.from({ length: Math.max(0, HACKATHON_SLOTS - hacks.length) }, (_, i) => <HackSlot key={i} />)}
        </div>
      </section>

      {/* JOURNEY */}
      <section className="wrap sec" id="journey">
        <h2 className="rv">The journey.</h2>
        <p className="sub rv">Nine years in crypto, one step at a time.</p>
        <div className="tl">
          <div className="fill" />
          {steps.map((j, i) => (
            <div key={j.year} className={'ms' + (i === steps.length - 1 ? ' now' : '')}>
              <span className="yr">{j.year}</span>
              <div className="card">
                <div className="ms-t"><h3>{j.title}</h3><p>{j.text}</p></div>
                <div className={'stack n' + Math.min(2, (j.photos || []).length)}>
                  {(j.photos || []).length ? j.photos.slice(0, 2).reverse().map((src, k) => <img key={src} className={'ph p' + k} src={src} alt={k ? '' : j.title} loading="lazy" />)
                    : <><span className="ph p0 back" /><span className="ph p1 empty"><i className={j.icon || 'fa-solid fa-camera'} /><small>Photo coming soon</small></span></>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TRAVEL */}
      <section className="wrap sec" id="travel">
        <h2 className="rv">Places I&apos;ve been.</h2>
        <p className="sub rv">Almost every corner of Vietnam, one album per place. Tap a pin or an album to open it.</p>
        <div className="trav">
          <VnMap trips={trips} />
          <div className="rv albw">
            <div className="albums">
              {trips.slice(0, 6).map((t) => {
                const has = t.count > 0
                const inner = (
                  <>
                    <div className="cv" style={{ '--g': `linear-gradient(135deg,${t.cover || '#1A222C,#0A0D11'})` }}>
                      {has && t.photos[0] ? <img src={t.photos[0].src} alt={t.name} loading="lazy" /> : <span className="soon-chip"><i className="fa-solid fa-clock" /> Coming soon</span>}
                    </div>
                    <div className="t"><b>{t.name}</b><small>{t.year} · {has ? `${t.count} photos` : 'coming soon'}</small></div>
                  </>
                )
                return <a key={t.id} className={'al' + (has ? '' : ' off')} href={'/travel/' + t.id}>{inner}</a>
              })}
            </div>
          </div>
        </div>
      </section>

      {/* NOW + WORK WITH ME */}
      <section className="wrap sec" id="now">
        <div className="two">
          <div className="card rv now" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 36 }}>Now.</h2><p className="upd" style={{ margin: '8px 0 18px' }}>Updated {now.updated}</p>
            <ul>
              {now.items.map(([ic, b, t]) => <li key={b}><i className={ic} /><span><b style={{ color: 'var(--ink)' }}>{b}</b> {t}</span></li>)}
              <li><i className="fa-solid fa-pen-nib" /><span>Writing on the <a href="/blog" style={{ color: 'var(--lime)' }}>blog</a> about building with AI.</span></li>
            </ul>
          </div>
          <WorkForm />
        </div>
      </section>

      {/* GM + NEWSLETTER */}
      <section className="wrap sec" id="gm">
        <div className="two">
          <div className="card rv" style={{ padding: 28 }}><GmWall initial={gms.map((g) => ({ ...g, created_at: String(g.created_at) }))} /></div>
          <div className="card rv" style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'radial-gradient(70% 120% at 100% 0,color-mix(in srgb,var(--lime) 12%,transparent),transparent 60%),var(--card)' }}>
            <h2 style={{ fontSize: 36 }}>The builder log.</h2>
            <p style={{ color: 'var(--mute)', margin: '10px 0 22px' }}>One short email when something ships: new projects, lessons, alpha. No spam, unsubscribe anytime.</p>
            <Newsletter />
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="wrap sec" id="contact">
        <div className="card ct rv">
          <div>
            <h2>Let&apos;s build<br />something real.</h2>
            <div className="mail"><code>{site.email}</code><CopyButton text={site.email} label="Copy email" done="Email copied!" /></div>
            <div className="ct-btns">
              <a className="btn" href="https://t.me/khanhuet" target="_blank" rel="noopener"><i className="fa-brands fa-telegram" /> Message on Telegram</a>
              <a className="btn" href={`mailto:${site.email}`}><i className="fa-regular fa-paper-plane" /> Open mail app</a>
            </div>
            <div className="slw"><span className="lbl">Short links <small>khanhuet.work/…</small></span><div className="sl2">{shortLinks.map(([k]) => <a key={k} href={'/' + k} className={'sl-' + k} title={'khanhuet.work/' + k}><span className="sli"><i className={SL_ICON[k] || 'fa-solid fa-link'} /></span><b>/{k}</b><small>{SL_NAME[k] || k}</small></a>)}</div></div>
          </div>
          <div className="qr2">
            <div className="qr2-card">
              <div className="qr2-hd"><span className="qr2-dot" />Scan me</div>
              <div className="qr2-code"><i className="qc qc-tl" /><i className="qc qc-tr" /><i className="qc qc-bl" /><i className="qc qc-br" /><div className="qrbox" dangerouslySetInnerHTML={{ __html: qr }} /><span className="qr2-k">K</span></div>
              <div className="qr2-url">khanhuet.work</div>
            </div>
            <div className="qr2-act"><SaveContact /><ShareSite /></div>
          </div>
        </div>
      </section>
    </>
  )
}

