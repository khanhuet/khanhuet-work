// =====================================================================
//  KHANHUET — all website content lives here. Edit this file to update
//  text, links, projects, journey and travel. No coding needed beyond
//  keeping the quotes and commas in place.
// =====================================================================

export const site = {
  url: 'https://khanhuet.work',
  name: 'Nguyen Van Khanh',
  displayName: 'Khanh Nguyen',
  brand: 'KHANHUET',
  handle: '@0xKevin42069',
  email: 'khanhuet.work@gmail.com',
  location: 'Hanoi, Vietnam',
  school: 'UET · VNU',
  timezone: 'Asia/Ho_Chi_Minh',
  currentlyBuilding: 'ZeroBots',
  title: 'khanhuet - web3 builder',
  description:
    'Nguyen Van Khanh (KHANHUET) is a Web3 builder from Hanoi building ZeroBots, Alpha Radar, DogStarter and DogScreener on BNB Chain and DogeOS.',

  // Hero photos: put files in /public/portraits and list them here.
  // They change every 5 seconds.
  portraits: ['/portraits/2.webp'],

  typing: [
    'whoami → Khanh, Web3 builder from Vietnam',
    'building → ZeroBots · Alpha Radar',
    'shipping → DogStarter · DogScreener',
    'status → open to collabs',
  ],

  about: [
    "I'm Khanh, a self-taught Web3 builder from Hanoi. I first ran into crypto in late 2017, studied at UET – Vietnam National University, and spent the next years learning the market from the inside: airdrops, DeFi, then years of trading.",
    'In 2026 I switched sides. Instead of only trading the market, I started building for it: launchpads and screeners on DogeOS, and anti-bot quests on BNB Chain.',
  ],
  aboutLast: 'I build fast with AI, ship in public, and care about one thing:',
  aboutStrong: 'real users over bots.',

  stats: [
    { n: 4, key: 'products', label: 'products shipped' },
    { n: 2, label: 'chains: DogeOS & BNB Chain' },
    { n: 9, suffix: '+', label: 'years in crypto (since 2017)' },
    { n: 4, key: 'bots', label: 'Telegram bots running' },
  ],

  // Live numbers. `key` is filled automatically from the project websites
  // (lib/live.js, refreshed every minute). `n` is the fallback if a site is down.
  liveStats: {
    items: [
      { key: 'humans', n: 71, label: 'real humans on ZeroBots', from: 'zerobots.network', url: 'https://zerobots.network/humans' },
      { key: 'checkins', n: 51, label: 'check-ins on mainnet', from: 'zerobots.network', url: 'https://zerobots.network' },
      { key: 'pairs', n: 493, label: 'pairs tracked on DogScreener', from: 'dogscreener.org', url: 'https://dogscreener.org' },
      { key: 'dexes', n: 4, label: 'DogeOS DEXes indexed', from: 'dogscreener.org', url: 'https://dogscreener.org' },
    ],
  },

  // [label, logo key from content/builtLogos.js, small caption]
  builtWith: [['Next.js','nextjs','Framework'],['Node.js','nodejs','Runtime'],['Vercel','vercel','Hosting'],['Claude','claude','AI partner'],['Solidity','solidity','Contracts'],['BNB Chain','bnb','Chain'],['DogeOS','doge','Chain'],['Telegram','telegram','Bots']],

  githubUser: 'khanhuet',
}

// icon: Font Awesome class, or "svg:binance"
export const socials = [
  { name: 'X', icon: 'fa-brands fa-x-twitter', handle: '@0xKevin42069', url: 'https://x.com/0xKevin42069', color: '#F2F4F7' },
  { name: 'Telegram', icon: 'fa-brands fa-telegram', handle: '@khanhuet', url: 'https://t.me/khanhuet', color: '#29A9EB' },
  { name: 'GitHub', icon: 'fa-brands fa-github', handle: 'khanhuet', url: 'https://github.com/khanhuet', color: '#F2F4F7' },
  { name: 'Discord', icon: 'fa-brands fa-discord', handle: 'khanhuet', copy: 'khanhuet', color: '#5865F2' },
  { name: 'LinkedIn', icon: 'fa-brands fa-linkedin', handle: '0xkevin97', url: 'https://www.linkedin.com/in/0xkevin97', color: '#0A84FF' },
  { name: 'Facebook', icon: 'fa-brands fa-facebook', handle: '@khanhuet', url: 'https://www.facebook.com/khanhuet', color: '#1877F2' },
  { name: 'Messenger', icon: 'fa-brands fa-facebook-messenger', handle: 'khanhuet', url: 'https://m.me/khanhuet', color: '#A33BFF' },
  { name: 'Instagram', icon: 'fa-brands fa-instagram', handle: '@khanhuet', url: 'https://www.instagram.com/khanhuet', color: '#E1306C' },
  { name: 'Threads', icon: 'fa-brands fa-threads', handle: '@khanhuet', url: 'https://www.threads.com/@khanhuet', color: '#F2F4F7' },
  { name: 'TikTok', icon: 'fa-brands fa-tiktok', handle: '@khanhuet', url: 'https://www.tiktok.com/@khanhuet', color: '#25F4EE' },
  { name: 'YouTube', icon: 'fa-brands fa-youtube', handle: '@khanhuet97', url: 'https://www.youtube.com/@khanhuet97', color: '#FF3B3B' },
  { name: 'Binance Square', icon: 'svg:binance', handle: '0xKevinCrypto', url: 'https://app.binance.com/uni-qr/cpro/0xKevinCrypto', color: '#F0B90B' },
  { name: 'Zalo', icon: 'svg:zalo', handle: '0988 270 697', url: 'https://zalo.me/0988270697', color: '#0068FF' },
  { name: 'Email', icon: 'fa-regular fa-envelope', handle: 'khanhuet.work', url: 'mailto:khanhuet.work@gmail.com', color: '#C6FF3D' },
]

// Short links: khanhuet.work/x → X profile, etc. Edit content/shortlinks.json
import shortLinksData from './shortlinks.json'
export const shortLinks = shortLinksData

export const projects = [
  {
    slug: 'zerobots', name: 'ZeroBots', color: '#C6FF3D', logo: 'zerobots', status: 'live', statusLabel: 'Live · Mainnet', chain: 'BNB Chain',
    bot: 'zero_bots_bot', url: 'https://zerobots.network',
    tagline: 'Zero bots. Real players. Proven on-chain.',
    desc: 'On-chain quests on BNB Chain where only Binance Agent ID holders count. One Agent ID, one player.',
    chips: ['BNB Chain', 'Agent ID', 'Quests', 'HumanScore'],
    features: [
      ['fa-solid fa-list-check', 'Quests with proof', 'A quest counts only when your wallet really sends the transaction.'],
      ['fa-solid fa-gauge-high', 'HumanScore', 'A 0–100 score any app can read on-chain.'],
      ['fa-solid fa-calendar-check', 'Daily check-in', 'One tap a day keeps your streak alive.'],
      ['fa-solid fa-shield-halved', 'Bots stay out', 'Wallets without an Agent ID can’t play.'],
      ['fa-solid fa-compass', 'Hackathon Explorer', 'Try apps built for Agent ID holders.'],
      ['fa-solid fa-bullhorn', 'Campaigns', 'Projects run their own quests for real humans.'],
    ],
    links: [
      ['fa-solid fa-globe', 'https://zerobots.network'], ['fa-brands fa-x-twitter', 'https://x.com/zero_bots'],
      ['fa-brands fa-telegram', 'https://t.me/zerobots_news'], ['fa-solid fa-comments', 'https://t.me/zerobots_chat'],
      ['fa-brands fa-discord', 'https://discord.gg/PDwxmY8Bh'], ['fa-brands fa-youtube', 'https://youtube.com/@zero_bots'],
      ['fa-brands fa-github', 'https://github.com/zero-bots/zerobots'],
    ],
    chat: [['u', '/start'], ['b', 'Welcome to ZeroBots! Real humans only. Pick an option:', ['Check in', 'My score', 'Quests', 'Help']], ['u', 'My score'], ['b', 'HumanScore: 82 / 100 · streak 7 days']],
    roadmap: [['done', 'Mainnet launch on BNB Chain'], ['done', 'HumanScore + daily check-in'], ['doing', 'Partner quests (6 live)'], ['next', 'Partner perks']],
    screenshots: [], // e.g. ['/shots/zerobots-1.webp', ...]
    contracts: [],   // e.g. [{ label: 'Main contract', address: '0x…', explorer: 'https://bscscan.com/address/0x…' }]
  },
  {
    slug: 'alpha-radar', name: 'Alpha Radar', color: '#C6FF3D', logo: 'alpha', status: 'live', statusLabel: 'Live', chain: 'Binance Alpha',
    bot: 'ZeroBotsAlphaBot', url: 'https://alpha.zerobots.network',
    tagline: 'A Binance Alpha screener by ZeroBots.',
    desc: 'Ranks Binance Alpha coins on 20 criteria from live prices and public data, and surfaces a Top 6 worth a closer look.',
    chips: ['Binance Alpha', 'Screener', 'Data'],
    features: [
      ['fa-solid fa-ranking-star', '20-criteria score', 'Every coin scored on the same 20 rules.'],
      ['fa-solid fa-trophy', 'Top 6', 'The six coins with the most potential right now.'],
      ['fa-solid fa-filter', 'Filters', 'Narrow the list down to what you care about.'],
      ['fa-solid fa-chart-line', 'Pump / dump history', 'See how each coin moved before.'],
      ['fa-solid fa-table-cells', 'Heatmap', 'The whole market at a glance.'],
      ['fa-solid fa-square-root-variable', 'Open formula', 'The scoring formula is public.'],
    ],
    links: [['fa-solid fa-globe', 'https://alpha.zerobots.network'], ['fa-brands fa-telegram', 'https://t.me/ZeroBotsAlphaBot'], ['fa-brands fa-x-twitter', 'https://x.com/zero_bots']],
    chat: [['u', '/start'], ['b', 'Alpha Radar is ready. What do you want to see?', ['Top 6', 'Heatmap', 'Alerts', 'Help']], ['u', 'Top 6'], ['b', 'Top 6 right now, scored on 20 criteria. Tap a coin for details.']],
    roadmap: [['done', '20-criteria scoring'], ['done', 'Top 6 + heatmap'], ['doing', 'Telegram alerts'], ['next', 'More data sources']],
    screenshots: [], contracts: [],
  },
  {
    slug: 'dogstarter', name: 'DogStarter', color: '#E39B3B', logo: 'dogstarter', logoImg: '/brand/dogstarter-icon.png', status: 'test', statusLabel: 'Testnet', chain: 'DogeOS',
    bot: 'DogstarterBot', url: 'https://dogstarter.dog',
    tagline: 'Launch and trade memecoins on DogeOS.',
    desc: 'A fair-launch memecoin launchpad on DogeOS with a bonding curve, auto-graduation to DogSwap and locked LP.',
    chips: ['DogeOS', 'Launchpad', 'Bonding curve'],
    features: [
      ['fa-solid fa-chart-area', 'Fair bonding curve', 'Everyone buys on the same curve.'],
      ['fa-solid fa-graduation-cap', 'Auto-graduation', 'Graduates straight to the DogSwap DEX.'],
      ['fa-solid fa-lock', 'LP locked', 'Liquidity is locked at graduation.'],
      ['fa-solid fa-coins', '60% to creators', 'Creators earn 60% of their token’s trading fees.'],
      ['fa-solid fa-envelope', 'Email or wallet', 'Sign in either way.'],
      ['fa-solid fa-user-shield', 'No seed phrases', 'Never asks for your seed phrase.'],
    ],
    links: [
      ['fa-solid fa-globe', 'https://dogstarter.dog'], ['fa-brands fa-telegram', 'https://t.me/DogstarterBot'], ['fa-brands fa-x-twitter', 'https://x.com/dogstarterhq'],
      ['fa-solid fa-bullhorn', 'https://t.me/dogstarter'], ['fa-solid fa-comments', 'https://t.me/dogstarter_dog'], ['fa-brands fa-discord', 'https://discord.gg/TDBBPEGH2'],
      ['fa-brands fa-github', 'https://github.com/dogstarter'], ['fa-brands fa-youtube', 'https://www.youtube.com/@dogstarter'],
      ['fa-brands fa-tiktok', 'https://www.tiktok.com/@dogstarter_dog'], ['fa-brands fa-medium', 'https://dogstarter.medium.com'],
    ],
    chat: [['u', '/start'], ['b', 'Woof! Welcome to DogStarter on DogeOS.', ['New launches', 'Trending', 'My tokens', 'Help']], ['u', 'New launches'], ['b', 'Here are the newest tokens on the curve.']],
    roadmap: [['done', 'Testnet on DogeOS Chikyu'], ['doing', 'Creator onboarding'], ['next', 'Mainnet launch with DogeOS']],
    screenshots: [], contracts: [],
  },
  {
    slug: 'dogscreener', name: 'DogScreener', color: '#E39B3B', logo: 'dogscreener', status: 'test', statusLabel: 'Testnet', chain: 'DogeOS',
    bot: 'useDogSniperBot', url: 'https://dogscreener.org',
    tagline: 'Live prices, charts and new pairs on DogeOS.',
    desc: 'The token screener for DogeOS: prices, charts, new pairs and smart-money wallets, read straight from the chain.',
    chips: ['DogeOS', 'Screener', 'Charts'],
    features: [
      ['fa-solid fa-magnifying-glass-chart', 'Token screener', 'Filter by LP locked, logo, score and more.'],
      ['fa-solid fa-bolt', 'Pulse', 'New, hot and settled pairs in one view.'],
      ['fa-solid fa-wallet', 'Smart money', 'Follow the top wallets.'],
      ['fa-solid fa-bell', 'Watchlist & alerts', 'Never miss a move.'],
      ['fa-solid fa-skull-crossbones', 'Rug history', 'Know which tokens went bad.'],
      ['fa-solid fa-code', 'API', 'Build on top of the data.'],
    ],
    links: [
      ['fa-solid fa-globe', 'https://dogscreener.org'], ['fa-brands fa-telegram', 'https://t.me/useDogSniperBot'], ['fa-brands fa-x-twitter', 'https://x.com/dogscreener_org'],
      ['fa-solid fa-bullhorn', 'https://t.me/dogscreener_org'], ['fa-solid fa-comments', 'https://t.me/dogscreener_discuss'],
      ['fa-brands fa-discord', 'https://discord.gg/VwYf5KuPQ'], ['fa-brands fa-github', 'https://github.com/dogscreener'],
    ],
    chat: [['u', '/start'], ['b', 'DogSniper is online. Send a token address or pick:', ['New pairs', 'Hot', 'Watchlist', 'Help']], ['u', 'New pairs'], ['b', '3 new pairs in the last 10 minutes on DogeOS.']],
    roadmap: [['done', 'Testnet live, 4 DEXes tracked'], ['done', 'Smart money + rug history'], ['next', 'Mainnet with DogeOS']],
    screenshots: [], contracts: [],
  },
]

export const milestones = [
  ['fa-solid fa-trophy', 'Binance Agent ID Hackathon', 'Building ZeroBots for the Binance Wallet × BNB Chain hackathon.', 'Dec 2026'],
  ['fa-solid fa-rocket', 'ZeroBots on mainnet', 'Live on BNB Chain with 6 partner quests.', '2026'],
  ['fa-solid fa-chart-line', '256 tokens tracked', 'DogScreener follows every token on DogeOS testnet.', '2026'],
  ['fa-solid fa-dog', 'DogStarter testnet', 'Fair-launch memecoin launchpad on DogeOS Chikyu.', '2026'],
]

// photos: up to 2 images per step. Put files in /public/journey and list them,
// e.g. photos: ['/journey/2016-a.webp', '/journey/2016-b.webp']. Empty = placeholder.
export const journey = [
  { year: '2016', title: 'Freshman at UET – VNU', text: 'Started university in Hanoi. Learned to think like an engineer.', photos: [], icon: 'fa-solid fa-graduation-cap' },
  { year: 'Late 2017', title: 'Found crypto', text: 'Discovered crypto during the MLM-coin craze. Lesson one: learn to tell hype from real value.', photos: [], icon: 'fa-brands fa-bitcoin' },
  { year: '2017 – 2020', title: 'Watching & airdrops', text: 'Followed the market every day and farmed airdrops alongside my studies.', photos: [], icon: 'fa-solid fa-parachute-box' },
  { year: '2020 – 2022', title: 'Deep into DeFi', text: 'Went all-in on DeFi summer and beyond: farms, pools, protocols.', photos: [], icon: 'fa-solid fa-water' },
  { year: '2022 – 2025', title: 'The trading years', text: 'Traded crypto full-time with some small wins. Biggest lesson: I skipped memes, and that was a mistake.', photos: [], icon: 'fa-solid fa-chart-line' },
  { year: '2026', title: 'Builder era', text: 'Market conditions changed, so I started building: DogStarter, DogScreener, ZeroBots and Alpha Radar.', photos: [], icon: 'fa-solid fa-hammer' },
]

export const now = {
  updated: 'Dec 2026',
  items: [
    ['fa-solid fa-robot', 'ZeroBots', 'for the Binance Wallet × BNB Chain Agent ID Hackathon: quests only real humans can do.'],
    ['fa-solid fa-satellite-dish', 'Alpha Radar', ': tuning the 20-criteria score that ranks Binance Alpha coins.'],
    ['fa-solid fa-rocket', 'DogStarter & DogScreener', ': testing on DogeOS testnet, getting ready for mainnet.'],
  ],
}

// Travel albums. Each place gets about 20 photos. Until photos are added the
// album shows "Coming soon" and its pin on the map is grey.
// To add photos: put the image links in `photos`, e.g.
//   photos: ['https://…/halong-1.webp', 'https://…/halong-2.webp', …]
// place = key in content/vn.json "pts" (hanoi, halong, sapa, danang, hoian,
// dalat, phuquoc, hcm), or give lng/lat for somewhere else.
// cover = two colours for the album card before photos exist.
export const trips = [
  { id: 'ha-long', name: 'Ha Long Bay', year: '2024', place: 'halong', cover: '#1F6F78,#0E2E36', photos: [] },
  { id: 'sapa', name: 'Sa Pa', year: '2023', place: 'sapa', cover: '#3E6B3A,#14240F', photos: [], labelLeft: true },
  { id: 'da-nang', name: 'Da Nang', year: '2024', place: 'danang', cover: '#2C5D8F,#0F1F33', photos: [] },
  { id: 'hoi-an', name: 'Hoi An', year: '2024', place: 'hoian', cover: '#B5852B,#3A2810', photos: [], labelLeft: true },
  { id: 'da-lat', name: 'Da Lat', year: '2025', place: 'dalat', cover: '#5E4B8B,#1D1730', photos: [] },
  { id: 'phu-quoc', name: 'Phu Quoc', year: '2025', place: 'phuquoc', cover: '#C2564A,#3A1612', photos: [], labelLeft: true },
]

// Tết mode turns on automatically between these dates (YYYY-MM-DD).
export const tet = { from: '2027-01-30', to: '2027-02-13' }

export const press = {
  short: 'Khanh (Nguyen Van Khanh) is a Web3 builder from Hanoi, Vietnam, building ZeroBots, Alpha Radar, DogStarter and DogScreener on BNB Chain and DogeOS.',
  long: 'In crypto since 2017 and a UET–VNU alumnus, Khanh spent years in airdrops, DeFi and trading before turning to building in 2026. His products focus on real users over bots: anti-sybil quests, launchpads and on-chain screeners.',
}

export const aiFacts = `
Khanh (Nguyen Van Khanh, brand KHANHUET, X @0xKevin42069) is a Web3 builder from Hanoi, Vietnam.
Studied at UET – Vietnam National University (2016–2020). Found crypto in late 2017, airdrops 2017–2020, DeFi 2020–2022, trading 2022–2025, building since 2026.
Projects: ZeroBots (live on BNB Chain mainnet; on-chain quests only for Binance Agent ID holders; HumanScore; daily check-in; zerobots.network; Telegram bot @zero_bots_bot),
Alpha Radar (live; Binance Alpha screener ranking coins on 20 criteria, Top 6; alpha.zerobots.network; Telegram @ZeroBotsAlphaBot),
DogStarter (testnet on DogeOS; fair-launch memecoin launchpad with bonding curve, auto-graduation to DogSwap, locked LP, creators earn 60% of trading fees; dogstarter.dog; Telegram @DogstarterBot),
DogScreener (testnet on DogeOS; token screener with prices, charts, new pairs, smart money, rug history; dogscreener.org; Telegram @useDogSniperBot).
Contact: email khanhuet.work@gmail.com, Telegram @khanhuet. Collabs: the "Work with me" form on khanhuet.work.
`

// X posts shown on the home page when none were added in /admin yet.
// (Posts added in /admin → X posts take priority.)
export const featuredXPosts = [
  {
    url: 'https://x.com/0xKevin42069/status/2131970772554158416',
    posted: 'Dec 13, 2026',
    image: 'https://pbs.twimg.com/media/HZZHx19agAAzMKv.jpg',
    text: "Missed the @cz_binance drama this morning? Here's the full story in 1 minute 👇\n\nRay Youssef, ex-CEO of P2P exchange Paxful, has spent days claiming CZ promised to build 100 schools in Africa and never gave a single satoshi.\n\nAnd of course Star Xu, the professional stick-in-the-wheel, showed up to quote it with a single \"Wow\"\n\nLast night CZ cleared it up:\n• He never pledged to donate to Ray's charity\n• Binance once talked about buying Paxful. They were too far apart on valuation, so it didn't happen. Binance then built its own P2P, grew fast in Africa and worldwide, and that's when Ray started attacking\n• Binance Charity funded and built 100+ schools in Africa on its own, back in 2018–2020\n\nAlso worth knowing: Ray was indicted by the US DOJ in February 2026, after Paxful pleaded guilty and paid a $4M fine. He calls the charges baseless.\n\nOne side built 100+ schools. The other is upset about a promise that was never made.\n\nCZ keeps building and doesn't reply to anyone. That's what stings",
  },
  {
    url: 'https://x.com/0xKevin42069/status/2131985506401722862',
    posted: 'Dec 12, 2026',
    image: 'https://pbs.twimg.com/media/HZU6ZU7agAA63aD.jpg',
    text: 'Built this because tracking Binance Alpha in 10 tabs was painful.\n\nAlpha Radar: every Alpha coin on one screen, with live prices, a 20-criteria score and a daily Top 6. Free.\n\nTry it → alpha.zerobots.network',
  },
  {
    url: 'https://x.com/0xKevin42069/status/2131645232122920983',
    posted: 'Dec 12, 2026',
    image: 'https://pbs.twimg.com/media/HZTxhbNbwAAp1Gf.jpg',
    text: "The crypto top 10 in 2017, 2021 and today. Three columns that show how brutal this market is.\n\n2017: Bitcoin Cash, Litecoin, IOTA, Dash, NEM and Bitcoin Gold were all top 10. Today, 7 of those 10 are gone from the top 10.\n\n2021: Cardano, Polkadot and Terra were \"blue chips\". None of them is in the top 10 now, and LUNA went to nearly zero.\n\nAcross all three snapshots, only 3 coins survived: BTC, ETH and XRP.\n\nToday's newcomers are TRX, HYPE and ZEC. Five years from now, how many of today's top 10 will still be there?",
  },
  {
    url: 'https://x.com/0xKevin42069/status/2131599927318863901',
    posted: 'Dec 12, 2026',
    image: 'https://pbs.twimg.com/media/HZTw_JFbcAI1WBr.jpg',
    text: "Every year, someone says Bitcoin is dead.\n\n2014: Mt. Gox collapses\n2015: Bitstamp hacked\n2016: The DAO hacked\n2017: The block size war\n2018: ICO bubble bursts\n2019: QuadrigaCX collapses\n2020: COVID market crash\n2021: China bans crypto\n2022: FTX collapses\n2023: US banking crisis\n2024: Germany sells its Bitcoin\n2025: The Oct 10 liquidation cascade\n2026: Quantum and AI fears\n\n13 years, 13 shocks. Every time, people sold everything and swore they'd never come back.\n\n#Bitcoin is still here.",
  },
]
