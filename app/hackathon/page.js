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
      <div className="hk-list">{list.map((h) => <HackCard key={h.slug} h={h} big />)}</div>
    </div>
  )
}
