// khanhuet.work/crypto: the crypto tools I use. Edit freely.
// [name, url, short note]. The icon is loaded from the site's own favicon.
// `mine: true` marks my own projects. `pick: true` shows it in "My daily stack".

export const cryptoCats = [
  {
    id: 'markets', name: 'Markets & data', icon: 'fa-solid fa-chart-simple',
    tools: [
      ['CoinMarketCap', 'https://coinmarketcap.com', 'Prices, rankings, new listings', { pick: true }],
      ['CoinGecko', 'https://www.coingecko.com', 'Prices, categories, trending'],
      ['TradingView', 'https://www.tradingview.com', 'Charts and indicators', { pick: true }],
      ['CoinGlass', 'https://www.coinglass.com', 'Funding, open interest, liquidations', { pick: true }],
      ['DefiLlama', 'https://defillama.com', 'TVL, fees, revenue, yields', { pick: true }],
      ['Token Terminal', 'https://tokenterminal.com', 'Protocol financials'],
      ['Artemis', 'https://www.artemis.xyz', 'Chain and app metrics'],
      ['Dune', 'https://dune.com', 'On-chain dashboards'],
      ['CryptoRank', 'https://cryptorank.io', 'Fundraising, unlocks, launchpads'],
    ],
  },
  {
    id: 'dex', name: 'DEX & meme charts', icon: 'fa-solid fa-chart-line',
    tools: [
      ['DexScreener', 'https://dexscreener.com', 'Every DEX pair, live', { pick: true }],
      ['GeckoTerminal', 'https://www.geckoterminal.com', 'DEX charts by CoinGecko'],
      ['GMGN', 'https://gmgn.ai', 'Meme coins, smart money'],
      ['Birdeye', 'https://birdeye.so', 'Solana and multichain charts'],
      ['DEXTools', 'https://www.dextools.io', 'Pair explorer'],
      ['DogScreener', 'https://dogscreener.org', 'DogeOS token screener', { mine: true, pick: true }],
    ],
  },
  {
    id: 'binance', name: 'Binance & BNB Chain', icon: 'fa-solid fa-coins',
    tools: [
      ['Binance', 'https://www.binance.com', 'Exchange'],
      ['Binance Alpha', 'https://www.binance.com/en/alpha', 'Early-stage tokens', { pick: true }],
      ['Binance Square', 'https://www.binance.com/en/square', 'News and creators'],
      ['Binance Wallet', 'https://web3.binance.com', 'Web3 wallet, airdrops, TGEs'],
      ['BNB Chain', 'https://www.bnbchain.org', 'Docs, ecosystem, grants'],
      ['BscScan', 'https://bscscan.com', 'BNB Chain explorer'],
      ['PancakeSwap', 'https://pancakeswap.finance', 'Main DEX on BNB Chain'],
      ['Four.meme', 'https://four.meme', 'Meme launchpad on BNB Chain'],
      ['ZeroBots', 'https://zerobots.network', 'Quests for real Agent ID holders', { mine: true }],
      ['Alpha Radar', 'https://alpha.zerobots.network', 'Ranks Binance Alpha coins', { mine: true, pick: true }],
    ],
  },
  {
    id: 'onchain', name: 'On-chain & wallets', icon: 'fa-solid fa-magnifying-glass-dollar',
    tools: [
      ['Arkham', 'https://intel.arkm.com', 'Who owns which wallet', { pick: true }],
      ['DeBank', 'https://debank.com', 'Portfolio of any wallet'],
      ['Nansen', 'https://www.nansen.ai', 'Smart money labels'],
      ['Bubblemaps', 'https://bubblemaps.io', 'Holder clusters'],
      ['Etherscan', 'https://etherscan.io', 'Ethereum explorer'],
      ['Solscan', 'https://solscan.io', 'Solana explorer'],
      ['Blockscout', 'https://www.blockscout.com', 'Open-source explorers'],
    ],
  },
  {
    id: 'airdrops', name: 'Airdrops & unlocks', icon: 'fa-solid fa-parachute-box',
    tools: [
      ['Tokenomist', 'https://tokenomist.ai', 'Token unlock calendar', { pick: true }],
      ['DefiLlama Airdrops', 'https://defillama.com/airdrops', 'Possible airdrops'],
      ['Galxe', 'https://www.galxe.com', 'Quests and campaigns'],
      ['Layer3', 'https://layer3.xyz', 'Quests'],
      ['ICO Drops', 'https://icodrops.com', 'ICO and IDO calendar'],
    ],
  },
  {
    id: 'safety', name: 'Safety checks', icon: 'fa-solid fa-shield-halved',
    tools: [
      ['Revoke.cash', 'https://revoke.cash', 'Remove old token approvals', { pick: true }],
      ['GoPlus', 'https://gopluslabs.io', 'Token and address security'],
      ['Token Sniffer', 'https://tokensniffer.com', 'Scam token checks'],
      ['Honeypot.is', 'https://honeypot.is', 'Can you sell this token?'],
      ['RugCheck', 'https://rugcheck.xyz', 'Solana token risks'],
      ['De.Fi Scanner', 'https://de.fi/scanner', 'Contract risk scan'],
    ],
  },
  {
    id: 'news', name: 'News & sentiment', icon: 'fa-solid fa-newspaper',
    tools: [
      ['Fear & Greed Index', 'https://alternative.me/crypto/fear-and-greed-index/', 'Market mood, daily'],
      ['The Block', 'https://www.theblock.co', 'News and data'],
      ['CoinDesk', 'https://www.coindesk.com', 'News'],
      ['Cointelegraph', 'https://cointelegraph.com', 'News'],
      ['LunarCrush', 'https://lunarcrush.com', 'Social sentiment'],
    ],
  },
  {
    id: 'build', name: 'Build & dev', icon: 'fa-solid fa-code',
    tools: [
      ['Chainlist', 'https://chainlist.org', 'Add any chain to your wallet'],
      ['Remix', 'https://remix.ethereum.org', 'Write and deploy contracts'],
      ['OpenZeppelin Wizard', 'https://wizard.openzeppelin.com', 'Safe contract templates'],
      ['Tenderly', 'https://tenderly.co', 'Simulate and debug transactions'],
      ['BNB Testnet Faucet', 'https://www.bnbchain.org/en/testnet-faucet', 'Free test BNB'],
      ['DogeOS', 'https://dogeos.com', 'Dogecoin app layer, testnet'],
      ['DogStarter', 'https://dogstarter.dog', 'Fair-launch launchpad on DogeOS', { mine: true }],
    ],
  },
]

// Coins in the live price strip (CoinGecko ids)
export const tickerCoins = [['bitcoin', 'BTC'], ['ethereum', 'ETH'], ['binancecoin', 'BNB'], ['solana', 'SOL'], ['dogecoin', 'DOGE']]
