import '@fortawesome/fontawesome-free/css/all.min.css'
import './globals.css'
import Header from '@/components/Header'
import TabBar from '@/components/TabBar'
import Effects from '@/components/Effects'
import AskAI from '@/components/AskAI'
import { TetButton } from '@/components/Widgets'
import { site, socials } from '@/content/site'

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s · KHANHUET' },
  description: site.description,
  applicationName: 'KHANHUET',
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: 'website', siteName: 'KHANHUET', url: site.url, title: site.title, description: site.description, images: ['/portraits/2.webp'] },
  twitter: { card: 'summary_large_image', creator: site.handle, title: site.title, description: site.description },
  appleWebApp: { capable: true, title: 'KHANHUET', statusBarStyle: 'black-translucent' },
}

export const viewport = { themeColor: '#0A0C0F', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Structured data so Google understands who this site is about.
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  alternateName: ['KHANHUET', 'Khanh', '0xKevin42069'],
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: 'Web3 builder',
  address: { '@type': 'PostalAddress', addressLocality: 'Hanoi', addressCountry: 'VN' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'VNU University of Engineering and Technology' },
  sameAs: socials.filter((s) => s.url && s.url.startsWith('https')).map((s) => s.url),
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Silkscreen:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <Effects />
        <Header />
        <main>{children}</main>
        <footer className="ft">
          <div className="wrap">
            <span>© {new Date().getFullYear()} {site.name} · KHANHUET</span>
            <TetButton />
            <span>Ctrl K to search · Konami code ↑↑↓↓←→←→BA</span>
          </div>
        </footer>
        <AskAI />
        <TabBar />
      </body>
    </html>
  )
}
