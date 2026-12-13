import sanitizeHtml from 'sanitize-html'

export function cleanHtml(html) {
  return sanitizeHtml(html || '', {
    allowedTags: ['h2', 'h3', 'p', 'br', 'a', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'img', 'figure', 'figcaption', 'hr'],
    allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'] },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: { a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener' }) },
  })
}

export function headings(html) {
  const out = []
  const re = /<h2[^>]*>(.*?)<\/h2>/gis
  let m
  while ((m = re.exec(html || ''))) out.push(m[1].replace(/<[^>]+>/g, '').trim())
  return out
}

// Adds id="section-1" … to each <h2> so the table of contents can link to it.
export function withHeadingIds(html) {
  let i = 0
  return (html || '').replace(/<h2>/g, () => `<h2 id="section-${++i}">`)
}

export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    .slice(0, 80)
}

export function readingTime(html) {
  const words = (html || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
