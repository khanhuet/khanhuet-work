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

// Date, time and GPS from a photo (JPEG, HEIC, PNG…). Returns { taken: 'YYYY-MM-DD', time: 'HH:MM', lat, lng }.
export async function photoInfo(file) {
  let ex = null
  try { const exifr = (await import('exifr')).default; ex = await exifr.parse(file, { tiff: true, exif: true, gps: true, xmp: false, icc: false, iptc: false }) } catch {}
  const pad = (n) => String(n).padStart(2, '0')
  const d = ex?.DateTimeOriginal || ex?.CreateDate || ex?.ModifyDate
  let taken = '', time = ''
  if (d instanceof Date && !isNaN(d)) { taken = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; time = `${pad(d.getHours())}:${pad(d.getMinutes())}` }
  if (!taken) taken = await photoDate(file)
  const lat = Number(ex?.latitude), lng = Number(ex?.longitude)
  const gps = isFinite(lat) && isFinite(lng) && !(lat === 0 && lng === 0)
  return { taken, time, lat: gps ? lat : null, lng: gps ? lng : null }
}

// The original we publish for download: same pixels, but the GPS location is removed
// (so a photo taken at home never shows where home is). JPEG: lossless edit of the EXIF block.
// Other formats (HEIC…): re-saved as a high-quality JPEG without any metadata.
export async function cleanOriginal(file) {
  if (/jpe?g$/i.test(file.type) || /\.jpe?g$/i.test(file.name || '')) {
    const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer)
    if (dv.getUint16(0) === 0xffd8) {
      let o = 2
      while (o < buf.length - 4) {
        const m = dv.getUint16(o); if ((m & 0xff00) !== 0xff00 || m === 0xffda) break
        const len = dv.getUint16(o + 2)
        if (m === 0xffe1 && dv.getUint32(o + 4) === 0x45786966) {
          const t = o + 10, le = dv.getUint16(t) === 0x4949
          const u16 = (q) => dv.getUint16(q, le), u32 = (q) => dv.getUint32(q, le)
          const ifd0 = t + u32(t + 4), n = u16(ifd0), SZ = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 }
          for (let i = 0; i < n; i++) {
            const e = ifd0 + 2 + i * 12
            if (u16(e) !== 0x8825) continue
            const g = t + u32(e + 8), gn = u16(g)
            for (let j = 0; j < gn; j++) { const ge = g + 2 + j * 12, sz = (SZ[u16(ge + 2)] || 1) * u32(ge + 4); if (sz > 4) { const vo = t + u32(ge + 8); if (vo + sz <= buf.length) buf.fill(0, vo, vo + sz) } }
            buf.fill(0, g + 2, g + 2 + gn * 12); dv.setUint16(g, 0, le)
          }
        } else if (m === 0xffe1) {
          // XMP block: blank it out if it carries a location
          const seg = new TextDecoder().decode(buf.subarray(o + 4, o + 2 + len))
          if (seg.startsWith('http://ns.adobe.com/xap/1.0/') && /GPS/i.test(seg)) buf.fill(0x20, o + 4 + 29, o + 2 + len)
        }
        o += 2 + len
      }
      return new Blob([buf], { type: 'image/jpeg' })
    }
  }
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const k = Math.min(1, 4096 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
    return await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.95))
  } catch { return null }
}

// Travel photo: web copy (long edge 2000px, WebP) + a download original without GPS.
// Returns { url, orig, w, h, taken }
export async function uploadPhoto(file, info) {
  const taken = info?.taken || await photoDate(file)
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
  const img = bmp || await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('This photo format cannot be opened here')); i.src = URL.createObjectURL(file) })
  const k = Math.min(1, 2000 / Math.max(img.width, img.height))
  const w = Math.round(img.width * k), h = Math.round(img.height * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(img, 0, 0, w, h)
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85))
  // Cloudflare R2: web copy + original (for the Download button)
  const orig = await cleanOriginal(file)
  const s = await fetch('/api/admin/r2-sign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origType: 'image/jpeg' }) })
  if (s.ok) {
    const sk = await s.json()
    const put = async (to, body, type) => { const r = await fetch(to, { method: 'PUT', headers: { 'Content-Type': type }, body }); if (!r.ok) throw new Error('R2 upload failed (' + r.status + ')') }
    await Promise.all([put(sk.web.put, blob, 'image/webp'), orig && put(sk.orig.put, orig, 'image/jpeg')])
    return { url: sk.web.url, orig: orig ? sk.orig.url : '', w, h, taken }
  }
  // Fallback: Vercel Blob (web copy only)
  const fd = new FormData(); fd.append('file', new File([blob], 'photo.webp', { type: 'image/webp' }))
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'Upload failed')
  return { url: j.url, orig: '', w, h, taken }
}

// Picture for projects (logo / screenshots): resized WebP, stored on Cloudflare R2 (or Vercel Blob if R2 isn't set up).
export async function uploadPic(file, { maxW = 1600, square = false } = {}) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
  const img = bmp || await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('This picture cannot be opened here')); i.src = URL.createObjectURL(file) })
  let sx = 0, sy = 0, sw = img.width, sh = img.height
  if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m }
  const k = Math.min(1, maxW / Math.max(sw, sh))
  const w = Math.round(sw * k), h = Math.round(sh * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.88))
  const s = await fetch('/api/admin/r2-sign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origType: 'image/jpeg' }) })
  if (s.ok) {
    const k2 = await s.json()
    const r = await fetch(k2.web.put, { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: blob })
    if (!r.ok) throw new Error('Upload failed (' + r.status + ')')
    return k2.web.url
  }
  const fd = new FormData(); fd.append('file', new File([blob], 'image.webp', { type: 'image/webp' }))
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'Upload failed')
  return j.url
}
