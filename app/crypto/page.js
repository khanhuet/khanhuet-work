import { cryptoCats, tickerCoins } from '@/content/crypto'
import { marketSnapshot } from '@/lib/live'
import CryptoBoard from '@/components/CryptoBoard'

export const revalidate = 60
export const metadata = {
  title: 'Crypto tools',
  description: 'The crypto tools and websites Khanh uses every day: markets, DEX charts, Binance & BNB Chain, on-chain, airdrops, safety checks and dev tools.',
}

export default async function Crypto() {
  const market = await marketSnapshot(tickerCoins)
  const total = cryptoCats.reduce((a, c) => a + c.tools.length, 0)
  return (
    <div className="wrap cx">
      <div className="bl-top">
        <div>
          <span className="chip">khanhuet.work/crypto</span>
          <h1 style={{ marginTop: 14 }}>Crypto tools.</h1>
          <p className="sub" style={{ margin: '10px 0 0' }}>{total} tools and websites for crypto, from your first wallet to pro trading and research. Grouped by topic and level. Star the ones you use, they stay at the top on your device.</p>
        </div>
      </div>
      <CryptoBoard cats={cryptoCats} market={market} />
    </div>
  )
}
