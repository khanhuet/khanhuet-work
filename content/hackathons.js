// Hackathons. Entries here show on the home page and on /hackathon.
// Diary posts written in /admin (category "Hackathon") show on /hackathon too.
// result: one key of RESULTS below. cover: an image path or URL (16:9).

export const RESULTS = {
  winner: { label: 'Winner', icon: 'fa-solid fa-trophy', color: '#FFD23D' },
  runnerup: { label: 'Runner-up', icon: 'fa-solid fa-medal', color: '#C9D0D9' },
  finalist: { label: 'Finalist', icon: 'fa-solid fa-award', color: '#3DDCFF' },
  top: { label: 'Top 10', icon: 'fa-solid fa-ranking-star', color: '#B98CFF' },
  mention: { label: 'Honorable mention', icon: 'fa-solid fa-star', color: '#FF9F43' },
  submitted: { label: 'Submitted', icon: 'fa-solid fa-paper-plane', color: '#9AA3B0' },
  building: { label: 'In progress', icon: 'fa-solid fa-hammer', color: 'var(--lime)' },
}

export const hackathons = [
  {
    slug: 'zerobots-agent-id-hackathon',
    event: 'Binance Wallet × BNB Chain Agent ID Hackathon',
    project: 'ZeroBots',
    logo: 'zerobots',
    date: 'Dec 2026',
    result: 'building',
    summary: 'On-chain quests on BNB Chain where only Binance Agent ID holders count. One Agent ID, one player.',
    body: [
      'ZeroBots is my entry for the Binance Wallet × BNB Chain Agent ID Hackathon. The idea is simple: quests that only real people can finish. Every player needs a Binance Agent ID, so bot farms are left out.',
      'Players can play from their wallet or let their AI agent prepare each transaction. A quest only counts when the wallet really sends the transaction on BNB Chain mainnet.',
      'Each wallet gets a HumanScore from 0 to 100 that any app can read on-chain. Other hackathon teams can open a free campaign and send real Agent ID users to their own contracts.',
    ],
    links: [['Website', 'https://zerobots.network'], ['Project page', '/zerobots'], ['Real Humans Board', 'https://zerobots.network/humans']],
  },
]

// Empty slots shown on the home page until there are 4 entries
export const HACKATHON_SLOTS = 4
