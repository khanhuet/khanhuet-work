import HackCard from '@/components/HackCard'
import { allHackathons } from '@/lib/hackathons'
import { RESULTS } from '@/content/hackathons'

export const revalidate = 60
export const metadata = { title: 'Hackathons', description: 'Hackathons Khanh has joined: the projects, the build diaries and the results.' }

export default async function Hackathons() {
  const list = await allHackathons()
  const wins = list.filter((h) => ['winner', 'runnerup', 'finalist', 'top', 'mention'].includes(h.result)).length
  return (
    <div className="wrap hkpage">
      <div className="bl-top">
        <div>
          <span className="chip">khanhuet.work/hackathon</span>
          <h1 style={{ marginTop: 14 }}>Hackathons.</h1>
          <p className="sub" style={{ margin: '10px 0 0' }}>What I built under a deadline, how it went, and what I learned.</p>
        </div>
        <div className="hk-stats">
          <div><b>{list.length}</b><span>hackathons</span></div>
          <div><b>{wins}</b><span>awards</span></div>
          <div><b>{list.filter((h) => h.result === 'building').length}</b><span>in progress</span></div>
        </div>
      </div>
      <div className="hk-legend">{Object.values(RESULTS).map((r) => <span key={r.label} style={{ '--rc': r.color }}><i className={r.icon} /> {r.label}</span>)}</div>
      {list.length === 0 && <div className="card" style={{ padding: 28 }}><h3>First hackathon diary coming soon.</h3></div>}
      {list.length > 0 && (
        <>
          <section className="ph-sec" style={{ marginTop: 0 }}>
            <div className="ph-hd"><h2><i className="fa-solid fa-bolt" /> Latest</h2></div>
            <div className="pgrid4">{list.slice(0, 4).map((h) => <HackCard key={h.slug} h={h} />)}</div>
          </section>
          {[...new Set(list.map((h) => (h.date.match(/\d{4}/) || ['Earlier'])[0]))].map((y) => (
            <section key={y} className="ph-sec">
              <div className="ph-hd"><h2><i className="fa-solid fa-calendar" /> {y}</h2></div>
              <div className="pgrid4">{list.filter((h) => (h.date.match(/\d{4}/) || ['Earlier'])[0] === y).map((h) => <HackCard key={h.slug} h={h} />)}</div>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
