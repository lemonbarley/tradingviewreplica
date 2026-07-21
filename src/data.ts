import { IndexItem, StockItem, CommunityTrend, EarningsItem } from "./types";

// Static Indices Data
export const initialIndices: IndexItem[] = [
  {
    symbol: "S&P 500",
    ticker: "SPX",
    price: 5815.03,
    changePercent: 1.24,
    badge: "500",
    badgeBg: "bg-error", // Red accent badge representing '500' index
    sparkline: [25, 20, 28, 15, 22, 5, 12, 19, 14, 27],
    trend: "up"
  },
  {
    symbol: "Nasdaq 100",
    ticker: "NDX",
    price: 20439.46,
    changePercent: 1.52,
    badge: "100",
    badgeBg: "bg-action-blue",
    sparkline: [28, 25, 15, 22, 5, 18, 8, 22, 14, 32],
    trend: "up"
  },
  {
    symbol: "Dow 30",
    ticker: "DJI",
    price: 42863.86,
    changePercent: -0.31,
    badge: "30",
    badgeBg: "bg-surface-dim",
    sparkline: [5, 15, 10, 25, 18, 28, 22, 14, 25, 10],
    trend: "down"
  }
];

// Comprehensive Markets Dataset
export const marketStocks: StockItem[] = [
  // US STOCKS
  {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    exchange: "NASDAQ: NVDA",
    price: 134.80,
    changePercent: 2.45,
    changeAmount: 3.22,
    sparkline: [128.5, 130.2, 129.4, 131.8, 130.5, 132.9, 131.2, 133.5, 132.8, 134.8],
    marketCap: "3.31 T",
    volume: "42.1 M",
    high: 135.20,
    low: 129.00,
    open: 129.50,
    category: "US stocks",
    logoText: "NVDA",
    logoBg: "bg-green-100 text-green-800"
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    exchange: "NASDAQ: AAPL",
    price: 231.41,
    changePercent: 0.81,
    changeAmount: 1.86,
    sparkline: [228.1, 229.4, 228.5, 230.1, 229.2, 230.8, 230.1, 231.5, 230.9, 231.41],
    marketCap: "3.48 T",
    volume: "28.4 M",
    high: 232.00,
    low: 228.00,
    open: 228.50,
    category: "US stocks",
    logoText: "AAPL",
    logoBg: "bg-blue-100 text-blue-800"
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    exchange: "NASDAQ: TSLA",
    price: 220.15,
    changePercent: -1.24,
    changeAmount: -2.76,
    sparkline: [225.8, 224.2, 225.1, 223.4, 224.5, 222.1, 223.0, 220.8, 221.5, 220.15],
    marketCap: "698.4 B",
    volume: "18.9 M",
    high: 226.50,
    low: 219.20,
    open: 225.80,
    category: "US stocks",
    logoText: "TSLA",
    logoBg: "bg-red-100 text-red-800"
  },
  {
    symbol: "AMD",
    name: "Advanced Micro Devices",
    exchange: "NASDAQ: AMD",
    price: 164.12,
    changePercent: 1.15,
    changeAmount: 1.87,
    sparkline: [159.2, 161.4, 160.5, 162.8, 161.9, 163.5, 162.1, 164.2, 163.4, 164.12],
    marketCap: "265.2 B",
    volume: "15.4 M",
    high: 165.00,
    low: 159.00,
    open: 159.50,
    category: "US stocks",
    logoText: "AMD",
    logoBg: "bg-purple-100 text-purple-800"
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    exchange: "NASDAQ: MSFT",
    price: 418.50,
    changePercent: 0.45,
    changeAmount: 1.87,
    sparkline: [415.2, 417.4, 416.5, 418.1, 417.2, 418.8, 417.9, 419.2, 418.0, 418.50],
    marketCap: "3.11 T",
    volume: "12.3 M",
    high: 420.00,
    low: 415.00,
    open: 416.20,
    category: "US stocks",
    logoText: "MSFT",
    logoBg: "bg-indigo-100 text-indigo-800"
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    exchange: "NASDAQ: AMZN",
    price: 184.22,
    changePercent: -1.05,
    changeAmount: -1.96,
    sparkline: [187.5, 186.2, 187.1, 185.4, 186.5, 184.1, 185.0, 183.8, 184.5, 184.22],
    marketCap: "1.92 T",
    volume: "24.5 M",
    high: 188.00,
    low: 183.00,
    open: 187.20,
    category: "US stocks",
    logoText: "AMZN",
    logoBg: "bg-amber-100 text-amber-800"
  },
  {
    symbol: "META",
    name: "Meta Platforms Inc.",
    exchange: "NASDAQ: META",
    price: 524.30,
    changePercent: 1.95,
    changeAmount: 10.02,
    sparkline: [512.1, 515.4, 514.5, 518.8, 517.9, 521.5, 520.1, 523.2, 521.8, 524.30],
    marketCap: "1.33 T",
    volume: "14.2 M",
    high: 526.00,
    low: 511.50,
    open: 512.00,
    category: "US stocks",
    logoText: "META",
    logoBg: "bg-teal-100 text-teal-800"
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    exchange: "NASDAQ: GOOGL",
    price: 172.54,
    changePercent: -0.76,
    changeAmount: -1.32,
    sparkline: [174.5, 173.2, 174.1, 172.4, 173.5, 171.1, 172.0, 171.8, 172.5, 172.54],
    marketCap: "2.14 T",
    volume: "16.8 M",
    high: 175.20,
    low: 171.00,
    open: 174.20,
    category: "US stocks",
    logoText: "GOOG",
    logoBg: "bg-emerald-100 text-emerald-800"
  },

  // WORLD STOCKS
  {
    symbol: "MC",
    name: "LVMH Moët Hennessy",
    exchange: "EPA: MC",
    price: 680.50,
    changePercent: 1.12,
    changeAmount: 7.50,
    sparkline: [671.0, 674.5, 672.0, 676.8, 675.0, 679.2, 677.1, 681.5, 678.8, 680.50],
    marketCap: "341.2 B EUR",
    volume: "1.2 M",
    high: 683.00,
    low: 670.00,
    open: 672.00,
    category: "World stocks",
    logoText: "LVMH",
    logoBg: "bg-stone-200 text-stone-800"
  },
  {
    symbol: "ASML",
    name: "ASML Holding N.V.",
    exchange: "AMS: ASML",
    price: 842.10,
    changePercent: -2.31,
    changeAmount: -19.90,
    sparkline: [864.0, 858.5, 861.0, 852.4, 855.0, 843.8, 848.0, 841.5, 845.8, 842.10],
    marketCap: "336.8 B EUR",
    volume: "2.1 M",
    high: 865.00,
    low: 839.00,
    open: 862.00,
    category: "World stocks",
    logoText: "ASML",
    logoBg: "bg-blue-200 text-blue-900"
  },
  {
    symbol: "SAP",
    name: "SAP SE",
    exchange: "XETR: SAP",
    price: 198.45,
    changePercent: 0.95,
    changeAmount: 1.87,
    sparkline: [195.2, 196.4, 195.5, 197.8, 196.9, 198.5, 197.1, 198.8, 197.4, 198.45],
    marketCap: "231.2 B EUR",
    volume: "3.4 M",
    high: 199.50,
    low: 195.00,
    open: 195.50,
    category: "World stocks",
    logoText: "SAP",
    logoBg: "bg-cyan-100 text-cyan-800"
  },
  {
    symbol: "7203",
    name: "Toyota Motor Corp.",
    exchange: "TSE: 7203",
    price: 3410.0,
    changePercent: 1.45,
    changeAmount: 49.0,
    sparkline: [3350, 3380, 3365, 3390, 3375, 3405, 3390, 3415, 3400, 3410.0],
    marketCap: "55.4 T JPY",
    volume: "18.5 M",
    high: 3425.0,
    low: 3345.0,
    open: 3360.0,
    category: "World stocks",
    logoText: "TM",
    logoBg: "bg-rose-100 text-rose-800"
  },

  // CRYPTO
  {
    symbol: "BTCUSD",
    name: "Bitcoin",
    exchange: "CRYPTO: BTC",
    price: 68241.20,
    changePercent: 2.31,
    changeAmount: 1540.30,
    sparkline: [66400, 67100, 66800, 67450, 67200, 67900, 67650, 68350, 68000, 68241.20],
    marketCap: "1.34 T",
    volume: "34.8 B",
    high: 68650.00,
    low: 66300.00,
    open: 66500.00,
    category: "Crypto",
    logoText: "₿",
    logoBg: "bg-orange-500 text-white",
    isCrypto: true
  },
  {
    symbol: "ETHUSD",
    name: "Ethereum",
    exchange: "CRYPTO: ETH",
    price: 2642.55,
    changePercent: 1.84,
    changeAmount: 47.80,
    sparkline: [2580, 2610, 2595, 2625, 2610, 2635, 2620, 2650, 2635, 2642.55],
    marketCap: "233.68 B",
    volume: "18.5 B",
    high: 2665.00,
    low: 2575.00,
    open: 2585.00,
    category: "Crypto",
    logoText: "Ξ",
    logoBg: "bg-blue-500 text-white",
    isCrypto: true
  },
  {
    symbol: "SOLUSD",
    name: "Solana",
    exchange: "CRYPTO: SOL",
    price: 158.45,
    changePercent: 4.12,
    changeAmount: 6.27,
    sparkline: [151.2, 154.4, 153.5, 156.8, 155.9, 158.5, 157.1, 159.2, 157.8, 158.45],
    marketCap: "74.12 B",
    volume: "4.2 B",
    high: 161.00,
    low: 150.50,
    open: 151.00,
    category: "Crypto",
    logoText: "◎",
    logoBg: "bg-purple-600 text-white",
    isCrypto: true
  },
  {
    symbol: "XRPUSD",
    name: "Ripple",
    exchange: "CRYPTO: XRP",
    price: 0.542,
    changePercent: -1.35,
    changeAmount: -0.007,
    sparkline: [0.552, 0.548, 0.550, 0.544, 0.547, 0.541, 0.543, 0.539, 0.545, 0.542],
    marketCap: "30.82 B",
    volume: "1.1 B",
    high: 0.554,
    low: 0.537,
    open: 0.551,
    category: "Crypto",
    logoText: "✕",
    logoBg: "bg-sky-600 text-white",
    isCrypto: true
  },

  // FUTURES
  {
    symbol: "ES1!",
    name: "E-mini S&P 500",
    exchange: "CME: ES1!",
    price: 5854.25,
    changePercent: 0.28,
    changeAmount: 16.50,
    sparkline: [5830, 5842, 5835, 5848, 5840, 5852, 5845, 5858, 5850, 5854.25],
    marketCap: "N/A",
    volume: "1.4 M",
    high: 5865.00,
    low: 5828.00,
    open: 5835.00,
    category: "Futures",
    logoText: "ES",
    logoBg: "bg-amber-200 text-amber-900"
  },
  {
    symbol: "CL1!",
    name: "Crude Oil Light Sweet",
    exchange: "NYMEX: CL1!",
    price: 70.82,
    changePercent: -1.45,
    changeAmount: -1.04,
    sparkline: [72.2, 71.8, 72.1, 71.4, 71.7, 70.9, 71.2, 70.5, 71.0, 70.82],
    marketCap: "N/A",
    volume: "380 K",
    high: 72.40,
    low: 70.30,
    open: 72.10,
    category: "Futures",
    logoText: "OIL",
    logoBg: "bg-neutral-800 text-yellow-50"
  },
  {
    symbol: "GC1!",
    name: "Gold Futures",
    exchange: "COMEX: GC1!",
    price: 2718.40,
    changePercent: 0.65,
    changeAmount: 17.60,
    sparkline: [2698, 2708, 2702, 2712, 2705, 2715, 2710, 2722, 2715, 2718.40],
    marketCap: "N/A",
    volume: "185 K",
    high: 2725.00,
    low: 2695.00,
    open: 2700.00,
    category: "Futures",
    logoText: "AU",
    logoBg: "bg-yellow-100 text-yellow-800"
  },

  // FOREX
  {
    symbol: "EURUSD",
    name: "EUR / USD",
    exchange: "FOREX",
    price: 1.0825,
    changePercent: -0.15,
    changeAmount: -0.0016,
    sparkline: [1.0845, 1.0838, 1.0841, 1.0832, 1.0835, 1.0822, 1.0828, 1.0820, 1.0827, 1.0825],
    marketCap: "N/A",
    volume: "N/A",
    high: 1.0855,
    low: 1.0815,
    open: 1.0842,
    category: "Forex",
    logoText: "€",
    logoBg: "bg-blue-600 text-white"
  },
  {
    symbol: "USDJPY",
    name: "USD / JPY",
    exchange: "FOREX",
    price: 150.45,
    changePercent: 0.35,
    changeAmount: 0.52,
    sparkline: [149.8, 150.1, 149.9, 150.3, 150.1, 150.5, 150.3, 150.6, 150.3, 150.45],
    marketCap: "N/A",
    volume: "N/A",
    high: 150.80,
    low: 149.60,
    open: 149.85,
    category: "Forex",
    logoText: "¥",
    logoBg: "bg-pink-600 text-white"
  },
  {
    symbol: "GBPUSD",
    name: "GBP / USD",
    exchange: "FOREX",
    price: 1.2982,
    changePercent: -0.08,
    changeAmount: -0.0010,
    sparkline: [1.2995, 1.2988, 1.2991, 1.2982, 1.2985, 1.2978, 1.2984, 1.2975, 1.2983, 1.2982],
    marketCap: "N/A",
    volume: "N/A",
    high: 1.3005,
    low: 1.2970,
    open: 1.2993,
    category: "Forex",
    logoText: "£",
    logoBg: "bg-red-600 text-white"
  }
];

// Subcategory Lists representing filters for movers
export const highestVolumeStocks: StockItem[] = [
  ...marketStocks.filter(s => ["NVDA", "AAPL", "TSLA", "AMD"].includes(s.symbol)),
  {
    symbol: "INTC",
    name: "Intel Corp.",
    exchange: "NASDAQ: INTC",
    price: 24.35,
    changePercent: -2.15,
    changeAmount: -0.54,
    sparkline: [25.1, 24.8, 25.0, 24.5, 24.7, 24.2, 24.4, 24.0, 24.5, 24.35],
    marketCap: "104.2 B",
    volume: "58.4 M",
    high: 25.20,
    low: 23.90,
    open: 25.10,
    category: "US stocks",
    logoText: "INTC",
    logoBg: "bg-blue-100 text-blue-700"
  },
  {
    symbol: "PLTR",
    name: "Palantir Technologies",
    exchange: "NYSE: PLTR",
    price: 43.82,
    changePercent: 5.64,
    changeAmount: 2.34,
    sparkline: [41.2, 42.5, 42.1, 43.2, 42.8, 43.5, 43.1, 44.0, 43.5, 43.82],
    marketCap: "98.5 B",
    volume: "32.1 M",
    high: 44.20,
    low: 41.00,
    open: 41.20,
    category: "US stocks",
    logoText: "PLTR",
    logoBg: "bg-neutral-200 text-neutral-800"
  }
];

export const mostVolatileStocks: StockItem[] = [
  {
    symbol: "ZYBT",
    name: "Zhengye Biotechnology Holding",
    exchange: "NASDAQ: ZYBT",
    price: 3.45,
    changePercent: 14.50,
    changeAmount: 0.44,
    sparkline: [3.01, 3.25, 3.10, 3.35, 3.15, 3.48, 3.25, 3.52, 3.30, 3.45],
    marketCap: "185.4 M",
    volume: "12.8 M",
    high: 3.65,
    low: 2.95,
    open: 3.00,
    category: "US stocks",
    logoText: "ZYBT",
    logoBg: "bg-teal-100 text-teal-800"
  },
  {
    symbol: "DJT",
    name: "Trump Media & Technology",
    exchange: "NASDAQ: DJT",
    price: 29.80,
    changePercent: -12.40,
    changeAmount: -4.20,
    sparkline: [34.5, 33.1, 33.8, 32.0, 32.5, 30.2, 31.0, 29.1, 30.5, 29.80],
    marketCap: "5.8 B",
    volume: "22.4 M",
    high: 35.10,
    low: 28.50,
    open: 34.20,
    category: "US stocks",
    logoText: "DJT",
    logoBg: "bg-slate-200 text-slate-800"
  },
  {
    symbol: "GME",
    name: "GameStop Corp.",
    exchange: "NYSE: GME",
    price: 21.45,
    changePercent: 8.95,
    changeAmount: 1.77,
    sparkline: [19.5, 20.2, 19.8, 20.8, 20.1, 21.5, 20.8, 21.9, 21.2, 21.45],
    marketCap: "9.2 B",
    volume: "15.2 M",
    high: 22.40,
    low: 19.30,
    open: 19.60,
    category: "US stocks",
    logoText: "GME",
    logoBg: "bg-red-100 text-red-900"
  },
  {
    symbol: "AMC",
    name: "AMC Entertainment",
    exchange: "NYSE: AMC",
    price: 4.32,
    changePercent: -9.81,
    changeAmount: -0.47,
    sparkline: [4.82, 4.71, 4.75, 4.62, 4.68, 4.41, 4.52, 4.28, 4.38, 4.32],
    marketCap: "1.4 B",
    volume: "11.1 M",
    high: 4.85,
    low: 4.25,
    open: 4.80,
    category: "US stocks",
    logoText: "AMC",
    logoBg: "bg-yellow-100 text-yellow-900"
  }
];

export const stockGainers: StockItem[] = [
  ...mostVolatileStocks.filter(s => s.changePercent > 0),
  {
    symbol: "PLTR",
    name: "Palantir Technologies",
    exchange: "NYSE: PLTR",
    price: 43.82,
    changePercent: 5.64,
    changeAmount: 2.34,
    sparkline: [41.2, 42.5, 42.1, 43.2, 42.8, 43.5, 43.1, 44.0, 43.5, 43.82],
    marketCap: "98.5 B",
    volume: "32.1 M",
    high: 44.20,
    low: 41.00,
    open: 41.20,
    category: "US stocks",
    logoText: "PLTR",
    logoBg: "bg-neutral-200 text-neutral-800"
  },
  {
    symbol: "NFLX",
    name: "Netflix Inc.",
    exchange: "NASDAQ: NFLX",
    price: 724.50,
    changePercent: 3.12,
    changeAmount: 21.90,
    sparkline: [701, 708, 704, 715, 710, 720, 715, 726, 720, 724.50],
    marketCap: "311.2 B",
    volume: "4.8 M",
    high: 728.00,
    low: 700.00,
    open: 702.00,
    category: "US stocks",
    logoText: "NFLX",
    logoBg: "bg-rose-100 text-rose-900"
  }
];

export const stockLosers: StockItem[] = [
  ...mostVolatileStocks.filter(s => s.changePercent < 0),
  {
    symbol: "ASML",
    name: "ASML Holding N.V.",
    exchange: "AMS: ASML",
    price: 842.10,
    changePercent: -2.31,
    changeAmount: -19.90,
    sparkline: [864.0, 858.5, 861.0, 852.4, 855.0, 843.8, 848.0, 841.5, 845.8, 842.10],
    marketCap: "336.8 B EUR",
    volume: "2.1 M",
    high: 865.00,
    low: 839.00,
    open: 862.00,
    category: "World stocks",
    logoText: "ASML",
    logoBg: "bg-blue-200 text-blue-900"
  },
  {
    symbol: "NKE",
    name: "Nike Inc.",
    exchange: "NYSE: NKE",
    price: 78.45,
    changePercent: -3.85,
    changeAmount: -3.14,
    sparkline: [81.8, 81.2, 81.5, 80.4, 80.8, 79.2, 79.8, 78.0, 78.9, 78.45],
    marketCap: "118.4 B",
    volume: "8.4 M",
    high: 82.00,
    low: 77.80,
    open: 81.50,
    category: "US stocks",
    logoText: "NKE",
    logoBg: "bg-slate-100 text-slate-800"
  }
];

// Community Trends
export const communityTrends: CommunityTrend[] = [
  {
    symbol: "ZYBT",
    name: "Zhengye Biotechnology Holding",
    changePercent: 4.5,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    trend: "up"
  },
  {
    symbol: "MSTR",
    name: "MicroStrategy Inc.",
    changePercent: -2.1,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    trend: "down"
  },
  {
    symbol: "BTCUSD",
    name: "Bitcoin Crypto Speculation Idea",
    changePercent: 6.8,
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200",
    trend: "up"
  },
  {
    symbol: "TSLA",
    name: "Tesla Q3 Earnings Breakout Setup",
    changePercent: 2.15,
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    trend: "up"
  }
];

// Earnings Calendar
export const earningsEvents: EarningsItem[] = [
  {
    symbol: "SYF",
    name: "Synchrony Financial",
    date: "Today",
    estimate: "2.14 USD"
  },
  {
    symbol: "DHR",
    name: "Danaher Corporation",
    date: "Today",
    estimate: "1.84 USD"
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    date: "Tomorrow",
    estimate: "2.92 USD"
  },
  {
    symbol: "V",
    name: "Visa Inc.",
    date: "Tomorrow",
    estimate: "2.58 USD"
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    date: "Thursday",
    estimate: "1.64 USD"
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    date: "Thursday",
    estimate: "1.04 USD"
  }
];
