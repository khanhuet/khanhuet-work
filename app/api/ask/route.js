import { NextResponse } from 'next/server'
import { aiFacts } from '@/content/site'

const hits = new Map() // light rate limit: 20 questions / hour / IP

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local'
  const h = hits.get(ip) || { n: 0, at: Date.now() }
  if (Date.now() - h.at > 3600e3) { h.n = 0; h.at = Date.now() }
  if (++h.n > 20) return NextResponse.json({ answer: 'You have asked a lot! Please try again in an hour, or message Khanh on Telegram @khanhuet.' })
  hits.set(ip, h)

  const { messages } = await req.json().catch(() => ({}))
  const msgs = (Array.isArray(messages) ? messages : []).slice(-8)
    .map(([w, t]) => ({ role: w === 'u' ? 'user' : 'assistant', content: String(t).slice(0, 600) }))
  while (msgs.length && msgs[0].role !== 'user') msgs.shift()
  if (!msgs.length) return NextResponse.json({ error: 'Empty question' }, { status: 400 })

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ answer: 'The AI is not switched on yet. Meanwhile: Khanh builds ZeroBots, Alpha Radar, DogStarter and DogScreener. Reach him at khanhuet.work@gmail.com or Telegram @khanhuet.' })
  }
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 400,
        system: `You are the assistant on Khanh's personal website khanhuet.work. Answer briefly (max 4 sentences), friendly, in the visitor's language. Use only these facts; if something is not covered, say you don't know and suggest contacting Khanh. Never give financial advice or price predictions. Never share private details beyond these facts.\n\nFACTS:\n${aiFacts}`,
        messages: msgs,
      }),
    })
    const j = await r.json()
    const answer = j?.content?.find?.((c) => c.type === 'text')?.text
    return NextResponse.json({ answer: answer || 'Sorry, I could not answer that right now.' })
  } catch {
    return NextResponse.json({ answer: 'Sorry, I could not answer right now.' })
  }
}
