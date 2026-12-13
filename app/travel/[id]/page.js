import { notFound } from 'next/navigation'
import { trips } from '@/content/site'
import { Gallery } from '@/components/Widgets'

export const dynamicParams = false
export function generateStaticParams() { const ok = trips.filter((t) => t.photos.length); return ok.length ? ok.map((t) => ({ id: t.id })) : [{ id: '_' }] }

export async function generateMetadata({ params }) {
  const { id } = await params
  const t = trips.find((x) => x.id === id)
  return t ? { title: `${t.name} · Travel`, description: `Photos from ${t.name}, ${t.year}.` } : {}
}

export default async function Trip({ params }) {
  const { id } = await params
  const t = trips.find((x) => x.id === id)
  if (!t) notFound()
  return (
    <div className="wrap">
      <a className="back" href="/#travel"><i className="fa-solid fa-arrow-left" /> All trips</a>
      <div style={{ padding: '30px 0' }}>
        <span className="chip">{t.year} · {t.photos.length} photos</span>
        <h1 style={{ fontSize: 'clamp(46px,7vw,84px)', margin: '16px 0 10px', letterSpacing: '-.04em' }}>{t.name}</h1>
        {t.text && <p className="sub" style={{ margin: 0 }}>{t.text}</p>}
      </div>
      <Gallery title={t.name} photos={t.photos} />
    </div>
  )
}
