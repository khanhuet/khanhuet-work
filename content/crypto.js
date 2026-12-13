// khanhuet.work/crypto: the crypto tools I use. Edit freely.
// [name, url, short note]. The icon is loaded from the site's own favicon.
// `mine: true` marks my own projects. `pick: true` shows it in "My daily stack".

export const cryptoCats = [
  {
    id: 'start', name: 'Start here', icon: 'fa-solid fa-graduation-cap', level: 'Beginner',
    tools: [
      ['Binance Academy', 'https://academy.binance.com', 'Free lessons from zero', { pick: true }],
      ['CoinGecko Learn', 'https://www.coingecko.com/learn', 'Guides and explainers'],
      ['ethereum.org', 'https://ethereum.org/en/learn/', 'How Ethereum and wallets work'],
      ['Bitcoin.org', 'https://bitcoin.org/en/getting-started', 'Bitcoin basics'],
      ['Finematics', 'https://finematics.com', 'DeFi explained simply'],
    ],
  },
  {
    id: 'wallets', name: 'Wallets', icon: 'fa-solid fa-wallet', level: 'Beginner',
    tools: [
      ['Binance Wallet', 'https://web3.binance.com', 'Web3 wallet, Alpha, airdrops', { pick: true }],
      ['MetaMask', 'https://metamask.io', 'EVM browser wallet'],
      ['Rabby', 'https://rabby.io', 'EVM wallet with risk checks'],
      ['Phantom', 'https://phantom.com', 'Solana wallet'],
      ['Trust Wallet', 'https://trustwallet.com', 'Mobile multichain wallet'],
      ['OKX Wallet', 'https://web3.okx.com', 'Multichain wallet'],
      ['Ledger', 'https://www.ledger.com', 'Hardware wallet for long-term coins'],
    ],
  },
  {
    id: 'cex', name: 'Exchanges', icon: 'fa-solid fa-building-columns', level: 'Beginner',
    tools: [
      ['Binance', 'https://www.binance.com', 'Biggest exchange', { pick: true }],
      ['OKX', 'https://www.okx.com', 'Exchange'],
      ['Bybit', 'https://www.bybit.com', 'Exchange, derivatives'],
      ['Bitget', 'https://www.bitget.com', 'Exchange, copy trading'],
      ['Coinbase', 'https://www.coinbase.com', 'US-listed exchange'],
      ['Kraken', 'https://www.kraken.com', 'Exchange'],
    ],
  },
  {
    id: 'markets', name: 'Markets & data', icon: 'fa-solid fa-chart-simple', level: 'Beginner',
    tools: [
      ['CoinMarketCap', 'https://coinmarketcap.com', 'Prices, rankings, new listings', { pick: true }],
      ['CoinGecko', 'https://www.coingecko.com', 'Prices, categories, trending'],
      ['DefiLlama', 'https://defillama.com', 'TVL, fees, revenue, yields', { pick: true }],
      ['Artemis', 'https://www.artemis.xyz', 'Chain and app metrics'],
      ['Dune', 'https://dune.com', 'On-chain dashboards'],
    ],
  },
  {
    id: 'trading', name: 'Trading & derivatives', icon: 'fa-solid fa-chart-line', level: 'Pro',
    tools: [
      ['TradingView', 'https://www.tradingview.com', 'Charts and indicators', { pick: true }],
      ['CoinGlass', 'https://www.coinglass.com', 'Funding, open interest, liquidations', { pick: true }],
      ['Coinalyze', 'https://coinalyze.net', 'Futures data across exchanges'],
      ['Velo', 'https://velo.xyz', 'Derivatives dashboards'],
      ['Hyperliquid', 'https://app.hyperliquid.xyz', 'On-chain perps exchange'],
    ],
  },
  {
    id: 'dex', name: 'DEX & meme charts', icon: 'fa-solid fa-fire', level: 'Intermediate',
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
    id: 'binance', name: 'Binance & BNB Chain', icon: 'fa-solid fa-coins', level: 'Intermediate',
    tools: [
      ['Binance Alpha', 'https://www.binance.com/en/alpha', 'Early-stage tokens', { pick: true }],
      ['Binance Square', 'https://www.binance.com/en/square', 'News and creators'],
      ['BNB Chain', 'https://www.bnbchain.org', 'Docs, ecosystem, grants'],
      ['BscScan', 'https://bscscan.com', 'BNB Chain explorer'],
      ['PancakeSwap', 'https://pancakeswap.finance', 'Main DEX on BNB Chain'],
      ['Four.meme', 'https://four.meme', 'Meme launchpad on BNB Chain'],
      ['ZeroBots', 'https://zerobots.network', 'Quests for real Agent ID holders', { mine: true }],
      ['Alpha Radar', 'https://alpha.zerobots.network', 'Ranks Binance Alpha coins', { mine: true, pick: true }],
    ],
  },
  {
    id: 'solana', name: 'Solana', icon: 'fa-solid fa-sun', level: 'Intermediate',
    tools: [
      ['Jupiter', 'https://jup.ag', 'Best-price swaps on Solana'],
      ['pump.fun', 'https://pump.fun', 'Meme launchpad'],
      ['Solscan', 'https://solscan.io', 'Solana explorer'],
      ['RugCheck', 'https://rugcheck.xyz', 'Solana token risks'],
    ],
  },
  {
    id: 'bridge', name: 'Bridges & swaps', icon: 'fa-solid fa-shuffle', level: 'Intermediate',
    tools: [
      ['Jumper', 'https://jumper.exchange', 'Bridge and swap across chains'],
      ['Relay', 'https://relay.link', 'Fast cross-chain transfers'],
      ['1inch', 'https://1inch.io', 'DEX aggregator'],
      ['Chainlist', 'https://chainlist.org', 'Add any chain to your wallet'],
    ],
  },
  {
    id: 'defi', name: 'DeFi & yield', icon: 'fa-solid fa-seedling', level: 'Intermediate',
    tools: [
      ['DefiLlama Yields', 'https://defillama.com/yields', 'Compare yields everywhere'],
      ['Aave', 'https://aave.com', 'Lend and borrow'],
      ['Pendle', 'https://www.pendle.finance', 'Fixed and leveraged yield'],
    ],
  },
  {
    id: 'onchain', name: 'On-chain & wallets', icon: 'fa-solid fa-magnifying-glass-dollar', level: 'Pro',
    tools: [
      ['Arkham', 'https://intel.arkm.com', 'Who owns which wallet', { pick: true }],
      ['DeBank', 'https://debank.com', 'Portfolio of any wallet'],
      ['Nansen', 'https://www.nansen.ai', 'Smart money labels'],
      ['Bubblemaps', 'https://bubblemaps.io', 'Holder clusters'],
      ['Etherscan', 'https://etherscan.io', 'Ethereum explorer'],
      ['Blockscout', 'https://www.blockscout.com', 'Open-source explorers'],
    ],
  },
  {
    id: 'airdrops', name: 'Airdrops & unlocks', icon: 'fa-solid fa-parachute-box', level: 'Intermediate',
    tools: [
      ['Tokenomist', 'https://tokenomist.ai', 'Token unlock calendar', { pick: true }],
      ['DefiLlama Airdrops', 'https://defillama.com/airdrops', 'Possible airdrops'],
      ['Galxe', 'https://www.galxe.com', 'Quests and campaigns'],
      ['Layer3', 'https://layer3.xyz', 'Quests'],
      ['ICO Drops', 'https://icodrops.com', 'ICO and IDO calendar'],
    ],
  },
  {
    id: 'research', name: 'Research & funding', icon: 'fa-solid fa-flask', level: 'Pro',
    tools: [
      ['Messari', 'https://messari.io', 'Research reports'],
      ['Token Terminal', 'https://tokenterminal.com', 'Protocol financials'],
      ['CryptoRank', 'https://cryptorank.io', 'Fundraising, unlocks, launchpads'],
      ['RootData', 'https://www.rootdata.com', 'Projects, investors, rounds'],
      ['Kaito', 'https://www.kaito.ai', 'Mindshare and AI search'],
    ],
  },
  {
    id: 'safety', name: 'Safety checks', icon: 'fa-solid fa-shield-halved', level: 'Beginner',
    tools: [
      ['Revoke.cash', 'https://revoke.cash', 'Remove old token approvals', { pick: true }],
      ['GoPlus', 'https://gopluslabs.io', 'Token and address security'],
      ['Token Sniffer', 'https://tokensniffer.com', 'Scam token checks'],
      ['Honeypot.is', 'https://honeypot.is', 'Can you sell this token?'],
      ['De.Fi Scanner', 'https://de.fi/scanner', 'Contract risk scan'],
    ],
  },
  {
    id: 'news', name: 'News & sentiment', icon: 'fa-solid fa-newspaper', level: 'Beginner',
    tools: [
      ['Fear & Greed Index', 'https://alternative.me/crypto/fear-and-greed-index/', 'Market mood, daily'],
      ['The Block', 'https://www.theblock.co', 'News and data'],
      ['CoinDesk', 'https://www.coindesk.com', 'News'],
      ['Cointelegraph', 'https://cointelegraph.com', 'News'],
      ['LunarCrush', 'https://lunarcrush.com', 'Social sentiment'],
    ],
  },
  {
    id: 'portfolio', name: 'Portfolio & tax', icon: 'fa-solid fa-briefcase', level: 'Intermediate',
    tools: [
      ['CoinStats', 'https://coinstats.app', 'Track all wallets and exchanges'],
      ['Zerion', 'https://zerion.io', 'Wallet portfolio'],
      ['Koinly', 'https://koinly.io', 'Crypto tax reports'],
      ['Rotki', 'https://rotki.com', 'Private, open-source tracker'],
    ],
  },
  {
    id: 'build', name: 'Build & dev', icon: 'fa-solid fa-code', level: 'Pro',
    tools: [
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
