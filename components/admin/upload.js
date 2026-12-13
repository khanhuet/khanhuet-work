'use client'

// Resize/crop an image in the browser, then upload it. ratio = 16/9 for covers.
export async function uploadImage(file, { ratio = null, maxW = 1600 } = {}) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file) })
  let sx = 0, sy = 0, sw = img.width, sh = img.height
  if (ratio) {
    if (sw / sh > ratio) { sw = sh * ratio; sx = (img.width - sw) / 2 } else { sh = sw / ratio; sy = (img.height - sh) / 2 }
  }
  const w = Math.min(maxW, sw), h = Math.round((w * sh) / sw)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.82))
  const fd = new FormData(); fd.append('file', new File([blob], 'image.webp', { type: 'image/webp' }))
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'Upload failed')
  return j.url
}

// Reads the "date taken" (EXIF DateTimeOriginal) from a JPEG. Returns 'YYYY-MM-DD' or ''.
export async function photoDate(file) {
  try {
    const buf = new DataView(await file.slice(0, 256 * 1024).arrayBuffer())
    if (buf.getUint16(0) !== 0xffd8) throw 0
    let o = 2
    while (o < buf.byteLength - 4) {
      const marker = buf.getUint16(o), len = buf.getUint16(o + 2)
      if (marker === 0xffe1 && buf.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = buf.getUint16(t) === 0x4949
        const u16 = (p) => buf.getUint16(p, le), u32 = (p) => buf.getUint32(p, le)
        const find = (ifd, tag) => { const n = u16(ifd); for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === tag) return e } return 0 }
        const ifd0 = t + u32(t + 4)
        const ex = find(ifd0, 0x8769)
        const dirs = ex ? [t + u32(ex + 8), ifd0] : [ifd0]
        for (const d of dirs) {
          const e = find(d, 0x9003) || find(d, 0x0132)
          if (e) {
            const p = t + u32(e + 8)
            let s = ''; for (let i = 0; i < 10; i++) s += String.fromCharCode(buf.getUint8(p + i))
            if (/^\d{4}:\d{2}:\d{2}$/.test(s)) return s.replace(/:/g, '-')
          }
        }
        break
      }
      o += 2 + len
    }
  } catch {}
  const d = new Date(file.lastModified || Date.now())
  return d.toISOString().slice(0, 10)
}

// Travel photo: web copy (long edge 2000px, WebP) + the original file. Returns { url, orig, w, h, taken }
export async function uploadPhoto(file) {
  const taken = await photoDate(file)
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
  const img = bmp || await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file) })
  const k = Math.min(1, 2000 / Math.max(img.width, img.height))
  const w = Math.round(img.width * k), h = Math.round(img.height * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(img, 0, 0, w, h)
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85))
  // Cloudflare R2: web copy + untouched original (for the Download button)
  const s = await fetch('/api/admin/r2-sign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origType: file.type || 'image/jpeg' }) })
  if (s.ok) {
    const k = await s.json()
    const put = async (to, body, type) => { const r = await fetch(to, { method: 'PUT', headers: { 'Content-Type': type }, body }); if (!r.ok) throw new Error('R2 upload failed (' + r.status + ')') }
    await Promise.all([put(k.web.put, blob, 'image/webp'), put(k.orig.put, file, k.orig.type)])
    return { url: k.web.url, orig: k.orig.url, w, h, taken }
  }
  // Fallback: Vercel Blob (web copy only)
  const fd = new FormData(); fd.append('file', new File([blob], 'photo.webp', { type: 'image/webp' }))
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'Upload failed')
  return { url: j.url, orig: '', w, h, taken }
}
