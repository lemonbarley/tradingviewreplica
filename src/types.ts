export interface StockItem {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  changePercent: number;
  changeAmount: number;
  sparkline: number[];
  marketCap: string;
  volume: string;
  high: number;
  low: number;
  open: number;
  category: "US stocks" | "World stocks" | "Crypto" | "Futures" | "Forex";
  logoText: string;
  logoBg: string;
  isCrypto?: boolean;
}

export interface CommunityTrend {
  symbol: string;
  name: string;
  changePercent: number;
  avatar: string;
  trend: "up" | "down";
}

export interface EarningsItem {
  symbol: string;
  name: string;
  date: string;
  estimate: string;
}

export interface IndexItem {
  symbol: string;
  ticker: string;
  price: number;
  changePercent: number;
  badge: string;
  badgeBg: string;
  sparkline: number[];
  trend: "up" | "down";
}

export interface PortfolioPosition {
  symbol: string;
  shares: number;
  avgBuyPrice: number;
}
