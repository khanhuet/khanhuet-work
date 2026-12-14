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

// Live project numbers, read from the projects' own public endpoints.
// Cached for 60 seconds. Falls back to the numbers in content/site.js.
export async function liveNumbers() {
  const get = async (url) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(6000), next: { revalidate: 60 } })
      return r.ok ? await r.json() : null
    } catch {
      return null
    }
  }
  const [zb, ds] = await Promise.all([get('https://zerobots.network/api/status'), get('https://dogscreener.org/api/dexes/status')])
  const out = {}
  const zbLine = zb?.checks?.find((c) => /passes/.test(c.detail || ''))?.detail || ''
  const m = zbLine.match(/(\d+)\s*passes\s*·\s*(\d+)\s*check-ins/)
  if (m) { out.humans = +m[1]; out.checkins = +m[2] }
  if (Array.isArray(ds?.dexes)) { out.pairs = ds.dexes.reduce((a, d) => a + (d.pairs || 0), 0); out.dexes = ds.dexes.length }
  out.at = new Date().toISOString()
  return out
}

// Prices for the /crypto strip (CoinGecko, free) + Fear & Greed (alternative.me)
export async function marketSnapshot(coins) {
  const ids = coins.map(([id]) => id).join(',')
  const get = async (url) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(6000), next: { revalidate: 60 } })
      return r.ok ? await r.json() : null
    } catch {
      return null
    }
  }
  const [px, fg] = await Promise.all([
    get(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`),
    get('https://api.alternative.me/fng/?limit=1'),
  ])
  const prices = coins.map(([id, sym]) => ({ id, sym, usd: px?.[id]?.usd ?? null, ch: px?.[id]?.usd_24h_change ?? null }))
  const f = fg?.data?.[0]
  return { prices, fear: f ? { value: +f.value, label: f.value_classification } : null, at: new Date().toISOString() }
}

// Full X post data from the free fxtwitter API: text, date and first image
// (photo, video thumbnail or link-card image). No API key needed.
export async function xPostFull(url) {
  const m = url.match(/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)/)
  if (!m) return null
  try {
    const r = await fetch(`https://api.fxtwitter.com/${m[1]}/status/${m[2]}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (!r.ok) return null
    const t = (await r.json()).tweet
    if (!t) return null
    const media = t.media || {}
    const image = media.photos?.[0]?.url || media.videos?.[0]?.thumbnail_url || media.all?.[0]?.thumbnail_url || t.card?.image?.url || ''
    const date = t.created_timestamp ? new Date(t.created_timestamp * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }) : ''
    return { text: (t.raw_text?.text || t.text || '').replace(/\s*https:\/\/t\.co\/\S+$/,'').trim(), date, image: image.replace(/\?name=orig$/, '') }
  } catch {
    return null
  }
}

// How many of these Telegram bots are up: each public t.me/<bot> page is checked (cached 10 min).
// A bot counts when Telegram shows it as a bot ("Start Bot" / "bot" page). Falls back to the full count if Telegram can't be reached.
export async function botsAlive(bots) {
  const one = async (b) => {
    try {
      const r = await fetch(`https://t.me/${b}`, { signal: AbortSignal.timeout(6000), next: { revalidate: 600 } })
      if (!r.ok) return null
      const h = await r.text()
      if (!/tgme_page_title/.test(h)) return false
      return /tgme_action_button_new|tgme_page_extra/.test(h)
    } catch { return null }
  }
  const res = await Promise.all(bots.map(one))
  if (res.every((x) => x === null)) return bots.length
  return res.filter((x) => x !== false).length
}
