// Live data pulled on the server and cached (no API keys needed unless noted).

// Is each project website up? Checked at most every 5 minutes.
export async function projectStatus(url) {
  try {
    const ctrl = AbortSignal.timeout(6000)
    const r = await fetch(url, { method: 'GET', signal: ctrl, next: { revalidate: 300 } })
    return r.ok ? 'online' : 'down'
  } catch {
    return 'unknown'
  }
}

// GitHub contribution calendar. Needs GITHUB_TOKEN (a free classic token, no scopes).
export async function githubCalendar(user) {
  if (!process.env.GITHUB_TOKEN) return null
  try {
    const r = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}`,
        variables: { u: user },
      }),
      next: { revalidate: 3600 },
    })
    const j = await r.json()
    const cal = j?.data?.user?.contributionsCollection?.contributionCalendar
    if (!cal) return null
    const weeks = cal.weeks.slice(-26).map((w) => w.contributionDays.map((d) => d.contributionCount))
    return { total: cal.totalContributions, weeks }
  } catch {
    return null
  }
}

// Latest YouTube video from the public RSS feed. Needs YOUTUBE_CHANNEL_ID (starts with UC…).
export async function latestVideo() {
  const id = process.env.YOUTUBE_CHANNEL_ID
  if (!id) return null
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { next: { revalidate: 3600 } })
    const xml = await r.text()
    const entry = xml.split('<entry>')[1]
    if (!entry) return null
    const get = (tag) => (entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) || [])[1] || ''
    const videoId = get('yt:videoId')
    return { id: videoId, title: get('title').replace(/&amp;/g, '&'), published: get('published').slice(0, 10), url: `https://www.youtube.com/watch?v=${videoId}`, thumb: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` }
  } catch {
    return null
  }
}

// Reads the text of an X post from X's free oEmbed endpoint (no API key).
export async function xPostText(url) {
  try {
    const r = await fetch(`https://publish.x.com/oembed?omit_script=1&url=${encodeURIComponent(url)}`, { cache: 'no-store' })
    if (!r.ok) return null
    const j = await r.json()
    const p = (j.html.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1] || ''
    const text = p.replace(/<br\s*\/?>/g, '\n').replace(/<a[^>]*>(pic\.(twitter|x)\.com\/\S+)<\/a>/g, '').replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
    const date = (j.html.match(/<a[^>]*>([A-Z][a-z]+ \d{1,2}, \d{4})<\/a><\/blockquote>/) || [])[1] || ''
    return { text, date }
  } catch {
    return null
  }
}
