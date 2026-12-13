export default function NotFound() {
  return (
    <div className="wrap" style={{ padding: '120px 0', textAlign: 'center' }}>
      <p className="brand" style={{ justifyContent: 'center', fontSize: 64 }}>404<i /></p>
      <h1 style={{ fontSize: 40, margin: '20px 0 10px' }}>Page not found.</h1>
      <p style={{ color: 'var(--mute)' }}>This page doesn’t exist, or it moved.</p>
      <a className="btn pri" href="/" style={{ marginTop: 20 }}>Back home</a>
    </div>
  )
}
