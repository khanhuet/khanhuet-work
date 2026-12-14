import { site } from '@/content/site'
import { getProjects } from '@/lib/projects'
import { safeQuery } from '@/lib/db'
import { getTrips } from '@/lib/trips'
import { TOGETHER_NAMES } from '@/content/together'

export const revalidate = 3600

export default async function sitemap() {
  const projects = await getProjects()
  const posts = await safeQuery((db) => db`SELECT slug, category, updated_at FROM posts WHERE status = 'published' AND NOT COALESCE(hidden, false)`)
  const trips = await getTrips({ photos: false })
  const u = (p) => site.url + p
  return [
    { url: u('/'), changeFrequency: 'weekly', priority: 1 },
    { url: u('/blog'), changeFrequency: 'weekly', priority: 0.8 },
    { url: u('/hackathon'), changeFrequency: 'weekly', priority: 0.8 },
    { url: u('/crypto'), changeFrequency: 'weekly', priority: 0.8 },
    { url: u('/together'), changeFrequency: 'weekly', priority: 0.8 },
    { url: u('/press'), priority: 0.5 },
    ...projects.map((p) => ({ url: u('/' + p.slug), priority: 0.9 })),
    { url: u('/travel'), changeFrequency: 'monthly', priority: 0.6 },
    ...trips.map((t) => ({ url: u('/travel/' + t.id), priority: 0.4 })),
    ...posts.map((p) => ({ url: u((p.category === 'Hackathon' ? '/hackathon/' : TOGETHER_NAMES.includes(p.category) ? '/together/' : '/blog/') + p.slug), lastModified: p.updated_at, priority: 0.7 })),
  ]
}
