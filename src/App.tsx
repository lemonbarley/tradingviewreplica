import React, { useState, useEffect, useMemo } from "react";
import { StockItem, IndexItem, CommunityTrend, EarningsItem, PortfolioPosition } from "./types";
import {
  initialIndices,
  marketStocks,
  highestVolumeStocks,
  mostVolatileStocks,
  stockGainers,
  stockLosers,
  communityTrends,
  earningsEvents
} from "./data";
import {
  Search,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Globe,
  User,
  Star,
  Play,
  Pause,
  Clock,
  ArrowUpRight,
  Sparkles,
  Award,
  BookOpen,
  Calendar,
  X,
  Plus,
  Compass,
  Wallet,
  CheckCircle,
  HelpCircle,
  Settings,
  Bell,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import StockDetailModal from "./components/StockDetailModal";
import SearchPalette from "./components/SearchPalette";

export default function App() {
  // Global Data States
  const [indices, setIndices] = useState<IndexItem[]>(initialIndices);
  const [stocks, setStocks] = useState<StockItem[]>(marketStocks);
  const [activeSubheader, setActiveSubheader] = useState<string>("Markets");
  const [selectedCategory, setSelectedCategory] = useState<"US stocks" | "World stocks" | "Crypto" | "Futures" | "Forex">("US stocks");
  const [activeMoversTab, setActiveMoversTab] = useState<"Highest volume" | "Most volatile" | "Stock gainers" | "Stock losers">("Highest volume");

  // Live simulation controls
  const [liveUpdates, setLiveUpdates] = useState(true);
  const [priceFlash, setPriceFlash] = useState<Record<string, "up" | "down" | null>>({});

  // Expansion States
  const [expandedTrends, setExpandedTrends] = useState(2);
  const [expandedEarnings, setExpandedEarnings] = useState(2);

  // Modal / Drawer States
  const [selectedStock, setSelectedStock] = useState<StockItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Watchlist Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favorite_markets");
    return saved ? JSON.parse(saved) : ["NVDA", "BTCUSD", "AAPL"];
  });

  // Simulated Portfolio State
  const [portfolioBalance, setPortfolioBalance] = useState<number>(() => {
    const saved = localStorage.getItem("portfolio_balance");
    return saved ? parseFloat(saved) : 100000;
  });

  const [portfolioPositions, setPortfolioPositions] = useState<Record<string, PortfolioPosition>>(() => {
    const saved = localStorage.getItem("portfolio_positions");
    return saved ? JSON.parse(saved) : {};
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("favorite_markets", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("portfolio_balance", portfolioBalance.toString());
  }, [portfolioBalance]);

  useEffect(() => {
    localStorage.setItem("portfolio_positions", JSON.stringify(portfolioPositions));
  }, [portfolioPositions]);

  // Global hotkeys (Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Live Price Simulation Timer
  useEffect(() => {
    if (!liveUpdates) return;

    const interval = setInterval(() => {
      const flashMap: Record<string, "up" | "down" | null> = {};

      // Simulate index updates
      setIndices((prev) =>
        prev.map((idx) => {
          const change = (Math.random() - 0.48) * (idx.price * 0.002);
          const newPrice = idx.price + change;
          const pct = idx.changePercent + (change / idx.price) * 100;
          const trend = change >= 0 ? "up" : "down";
          flashMap[idx.ticker] = trend;

          // Extend sparkline by popping first element and appending new price factor
          const newSpark = [...idx.sparkline.slice(1), idx.sparkline[idx.sparkline.length - 1] + (change > 0 ? 1 : -1) * Math.random() * 2];

          return {
            ...idx,
            price: Number(newPrice.toFixed(2)),
            changePercent: Number(pct.toFixed(2)),
            sparkline: newSpark,
            trend: pct >= 0 ? "up" : "down"
          };
        })
      );

      // Simulate stock updates
      setStocks((prev) =>
        prev.map((stk) => {
          const change = (Math.random() - 0.49) * (stk.price * 0.003);
          const newPrice = stk.price + change;
          const pct = stk.changePercent + (change / stk.price) * 100;
          flashMap[stk.symbol] = change >= 0 ? "up" : "down";

          const newSpark = [...stk.sparkline.slice(1), stk.price + change];

          return {
            ...stk,
            price: Number(newPrice.toFixed(stk.isCrypto ? 2 : 2)),
            changePercent: Number(pct.toFixed(2)),
            changeAmount: Number((stk.changeAmount + change).toFixed(stk.isCrypto ? 2 : 2)),
            sparkline: newSpark
          };
        })
      );

      // Flash highlight logic
      setPriceFlash(flashMap);
      const flashTimeout = setTimeout(() => {
        setPriceFlash({});
      }, 600);

      return () => clearTimeout(flashTimeout);
    }, 4000);

    return () => clearInterval(interval);
  }, [liveUpdates]);

  // Star Watchlist Handler
  const toggleFavorite = (symbol: string) => {
    setFavorites((prev) => {
      if (prev.includes(symbol)) {
        return prev.filter((item) => item !== symbol);
      } else {
        return [...prev, symbol];
      }
    });
  };

  // Paper Trading Execution Handler
  const handleTrade = (symbol: string, shares: number, price: number, isBuy: boolean): boolean => {
    const totalCost = shares * price;

    if (isBuy) {
      if (portfolioBalance < totalCost) return false;

      setPortfolioBalance((prev) => prev - totalCost);
      setPortfolioPositions((prev) => {
        const existing = prev[symbol];
        if (existing) {
          const newShares = existing.shares + shares;
          const newAvg = (existing.avgBuyPrice * existing.shares + totalCost) / newShares;
          return {
            ...prev,
            [symbol]: { symbol, shares: newShares, avgBuyPrice: newAvg }
          };
        } else {
          return {
            ...prev,
            [symbol]: { symbol, shares, avgBuyPrice: price }
          };
        }
      });
      return true;
    } else {
      // Sell logic
      const existing = portfolioPositions[symbol];
      if (!existing || existing.shares < shares) return false;

      setPortfolioBalance((prev) => prev + totalCost);
      setPortfolioPositions((prev) => {
        const next = { ...prev };
        const updatedShares = existing.shares - shares;
        if (updatedShares === 0) {
          delete next[symbol];
        } else {
          next[symbol] = {
            ...existing,
            shares: updatedShares
          };
        }
        return next;
      });
      return true;
    }
  };

  // Calculated Portfolio Metrics
  const portfolioSummary = useMemo(() => {
    let holdingsValue = 0;
    let totalCostBasis = 0;

    Object.entries(portfolioPositions).forEach(([sym, val]) => {
      const pos = val as PortfolioPosition;
      const currentStock = stocks.find((s) => s.symbol === sym);
      const currentPrice = currentStock ? currentStock.price : pos.avgBuyPrice;
      holdingsValue += currentPrice * pos.shares;
      totalCostBasis += pos.avgBuyPrice * pos.shares;
    });

    const totalValue = portfolioBalance + holdingsValue;
    const profitLoss = holdingsValue - totalCostBasis;
    const profitLossPercent = totalCostBasis > 0 ? (profitLoss / totalCostBasis) * 100 : 0;

    return {
      holdingsValue,
      totalValue,
      profitLoss,
      profitLossPercent,
      positionsCount: Object.keys(portfolioPositions).length
    };
  }, [portfolioPositions, portfolioBalance, stocks]);

  // Category Filtration logic based on pill button click
  const filteredMoversData = useMemo(() => {
    let sourceList: StockItem[] = [];
    switch (activeMoversTab) {
      case "Most volatile":
        sourceList = mostVolatileStocks;
        break;
      case "Stock gainers":
        sourceList = stockGainers;
        break;
      case "Stock losers":
        sourceList = stockLosers;
        break;
      default:
        sourceList = highestVolumeStocks;
    }

    // Sync mock lists with current live prices
    return sourceList.map((mockStk) => {
      const liveMatch = stocks.find((s) => s.symbol === mockStk.symbol);
      return liveMatch ? { ...mockStk, price: liveMatch.price, changePercent: liveMatch.changePercent, changeAmount: liveMatch.changeAmount } : mockStk;
    });
  }, [activeMoversTab, stocks]);

  // Filter main stock list based on chosen Category Pill
  const mainStocksList = useMemo(() => {
    return stocks.filter((s) => s.category === selectedCategory);
  }, [stocks, selectedCategory]);

  // Sub-header logic filters which indices card is displayed
  const subheaderFilteredIndices = useMemo(() => {
    if (activeSubheader === "Crypto") {
      // Create indices cards with crypto assets
      return [
        {
          symbol: "Bitcoin Index",
          ticker: "BTCUSD",
          price: stocks.find((s) => s.symbol === "BTCUSD")?.price || 68241.2,
          changePercent: stocks.find((s) => s.symbol === "BTCUSD")?.changePercent || 2.31,
          badge: "BTC",
          badgeBg: "bg-orange-500",
          sparkline: stocks.find((s) => s.symbol === "BTCUSD")?.sparkline || [25, 20, 28, 15, 22, 5, 12, 19, 14, 27],
          trend: (stocks.find((s) => s.symbol === "BTCUSD")?.changePercent || 0) >= 0 ? "up" : "down" as "up" | "down"
        },
        {
          symbol: "Ethereum Index",
          ticker: "ETHUSD",
          price: stocks.find((s) => s.symbol === "ETHUSD")?.price || 2642.55,
          changePercent: stocks.find((s) => s.symbol === "ETHUSD")?.changePercent || 1.84,
          badge: "ETH",
          badgeBg: "bg-blue-500",
          sparkline: stocks.find((s) => s.symbol === "ETHUSD")?.sparkline || [28, 25, 15, 22, 5, 18, 8, 22, 14, 32],
          trend: (stocks.find((s) => s.symbol === "ETHUSD")?.changePercent || 0) >= 0 ? "up" : "down" as "up" | "down"
        },
        {
          symbol: "Solana Index",
          ticker: "SOLUSD",
          price: stocks.find((s) => s.symbol === "SOLUSD")?.price || 158.45,
          changePercent: stocks.find((s) => s.symbol === "SOLUSD")?.changePercent || 4.12,
          badge: "SOL",
          badgeBg: "bg-purple-600",
          sparkline: stocks.find((s) => s.symbol === "SOLUSD")?.sparkline || [5, 15, 10, 25, 18, 28, 22, 14, 25, 10],
          trend: (stocks.find((s) => s.symbol === "SOLUSD")?.changePercent || 0) >= 0 ? "up" : "down" as "up" | "down"
        }
      ];
    }
    return indices;
  }, [activeSubheader, indices, stocks]);

  // Crypto table list
  const cryptoRankingStocks = useMemo(() => {
    return stocks.filter((s) => s.isCrypto);
  }, [stocks]);

  // Watchlist stock objects list
  const watchlistStocks = useMemo(() => {
    return stocks.filter((s) => favorites.includes(s.symbol));
  }, [stocks, favorites]);

  // Sparkline Generator Helper for standard responsive vectors
  const generateSparkPath = (data: number[], width: number, height: number): string => {
    if (data.length === 0) return "";
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    return data
      .map((val, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * height;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  };

  return (
    <div id="precision_markets_root" className="min-h-screen bg-white flex flex-col justify-between">
      {/* Top Navigation Bar */}
      <header className="bg-white sticky top-0 z-40 border-b border-border-subtle h-16 flex items-center px-4 md:px-8">
        <div className="flex justify-between items-center w-full max-w-[1440px] mx-auto">
          {/* Left brand & Search */}
          <div className="flex items-center gap-8 flex-1">
            {/* TV Logo */}
            <div
              className="font-headline text-[32px] font-black text-on-surface flex items-center gap-1 cursor-pointer"
              onClick={() => {
                setActiveSubheader("Markets");
                setSelectedCategory("US stocks");
              }}
            >
              <span className="text-action-blue transform rotate-12 inline-block">TV</span>
            </div>

            {/* Global Search Bar trigger */}
            <div
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex items-center bg-surface-gray rounded-lg px-4 py-2 w-64 border border-transparent hover:border-outline-variant cursor-pointer group transition-all"
            >
              <Search className="w-4 h-4 text-outline mr-2" />
              <span className="text-sm text-outline-variant flex-1 text-left">Search (Ctrl+K)</span>
              <kbd className="text-[10px] bg-white border border-border-subtle px-1.5 py-0.5 rounded shadow-3xs font-semibold text-outline-variant font-mono">
                ⌘K
              </kbd>
            </div>

            {/* Header Links */}
            <nav className="hidden lg:flex items-center gap-6">
              {["Products", "Community", "Markets", "Brokers"].map((link) => (
                <button
                  key={link}
                  onClick={() => {
                    setActiveSubheader(link);
                    if (link === "Markets") setSelectedCategory("US stocks");
                  }}
                  className={`text-sm font-semibold transition-all relative py-5 ${
                    activeSubheader === link
                      ? "text-action-blue border-b-2 border-action-blue"
                      : "text-on-surface-variant hover:text-action-blue"
                  }`}
                >
                  {link}
                </button>
              ))}
              <button
                onClick={() => setAboutOpen(true)}
                className="text-sm font-semibold text-on-surface-variant hover:text-action-blue py-5"
              >
                About
              </button>
            </nav>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-4">
            {/* Live Feed Controller */}
            <button
              onClick={() => setLiveUpdates(!liveUpdates)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all shadow-3xs ${
                liveUpdates
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
              title={liveUpdates ? "Click to Pause Live Price Simulation" : "Click to Resume Live Price Simulation"}
            >
              <span className={`w-2 h-2 rounded-full ${liveUpdates ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
              <span className="hidden sm:inline">{liveUpdates ? "LIVE FEED" : "PAUSED"}</span>
              {liveUpdates ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Global Search icon for mobile screen sizes */}
            <button
              onClick={() => setSearchOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-surface-gray text-on-surface-variant"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Profile Portfolio triggers */}
            <button
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-gray text-on-surface-variant hover:text-action-blue relative"
            >
              <User className="w-5 h-5" />
              {portfolioSummary.positionsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-action-blue text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {portfolioSummary.positionsCount}
                </span>
              )}
            </button>

            {/* CTA Button */}
            <button
              onClick={() => {
                setSelectedStock(stocks.find((s) => s.symbol === "AAPL") || stocks[0]);
              }}
              className="bg-action-blue text-white text-xs font-bold px-5 py-2.5 rounded-lg hover:opacity-90 transition-all shadow-sm"
            >
              Trade Station
            </button>
          </div>
        </div>
      </header>

      {/* Sub-header Navigation Links */}
      <div className="bg-white border-b border-border-subtle overflow-x-auto hide-scrollbar sticky top-16 z-30">
        <div className="flex items-center gap-6 px-4 md:px-8 h-12 max-w-[1440px] mx-auto whitespace-nowrap">
          {["Indices", "Stocks", "Crypto", "Futures", "Forex", "Bonds", "ETFs", "Economy"].map((item) => {
            const isMatched =
              (item === "Indices" && selectedCategory === "US stocks" && activeSubheader === "Markets") ||
              (item === "Stocks" && (selectedCategory === "US stocks" || selectedCategory === "World stocks")) ||
              (item === "Crypto" && selectedCategory === "Crypto") ||
              (item === "Futures" && selectedCategory === "Futures") ||
              (item === "Forex" && selectedCategory === "Forex");

            return (
              <button
                key={item}
                onClick={() => {
                  setActiveSubheader(item);
                  if (item === "Indices") {
                    setSelectedCategory("US stocks");
                  } else if (item === "Stocks") {
                    setSelectedCategory("US stocks");
                  } else if (item === "Crypto") {
                    setSelectedCategory("Crypto");
                  } else if (item === "Futures") {
                    setSelectedCategory("Futures");
                  } else if (item === "Forex") {
                    setSelectedCategory("Forex");
                  }
                }}
                className={`text-xs font-semibold h-full px-1 transition-colors relative border-b-2 ${
                  isMatched ? "text-action-blue font-bold border-action-blue" : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8 py-8 md:py-12">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 cursor-pointer group">
                <h1 className="font-headline text-4xl md:text-5xl font-black text-on-surface tracking-tight leading-none">
                  Markets, everywhere
                </h1>
                <Compass className="w-8 h-8 text-outline group-hover:text-action-blue group-hover:rotate-45 transition-all duration-350 mt-1" />
              </div>
              <p className="text-sm text-on-surface-variant mt-2 font-medium">
                Comprehensive asset tracking with real-time volatility tracking and virtual trade placement.
              </p>
            </div>

            {/* Quick Balance Summary for quick glance */}
            <div
              onClick={() => setProfileOpen(true)}
              className="bg-surface-gray/40 border border-border-subtle rounded-xl px-4 py-3 cursor-pointer hover:bg-surface-gray transition-all flex items-center gap-3 shadow-3xs"
            >
              <div className="w-8 h-8 rounded-full bg-action-blue/10 flex items-center justify-center text-action-blue">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-outline uppercase leading-none">Simulated Portfolio</p>
                <p className="text-sm font-bold text-on-surface mt-1 tabular-nums">
                  ${portfolioSummary.totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Pill category selection filter */}
          <div className="flex gap-2.5 mt-8 overflow-x-auto hide-scrollbar pb-1">
            {(["US stocks", "World stocks", "Crypto", "Futures", "Forex"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 bg-white rounded-full text-xs font-bold border transition-all whitespace-nowrap shadow-3xs ${
                  selectedCategory === cat
                    ? "bg-surface-gray text-on-surface border-border-subtle"
                    : "text-on-surface-variant hover:bg-surface-gray border-transparent"
                }`}
              >
                {cat}
              </button>
            ))}

            {favorites.length > 0 && (
              <button
                onClick={() => {
                  // Focus US stocks list but we can flag favorite view in listings if wanted
                  setSelectedCategory("US stocks");
                }}
                className="px-4 py-2 bg-amber-50 rounded-full text-xs font-bold border border-amber-200 text-amber-700 flex items-center gap-1.5 transition-all shadow-3xs"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                Favorites ({favorites.length})
              </button>
            )}
          </div>
        </section>

        {/* Indices Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-headline text-lg font-bold text-on-surface flex items-center gap-1 group cursor-pointer hover:text-action-blue transition-all">
              {activeSubheader === "Crypto" ? "Crypto Indices" : "Indices"}{" "}
              <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-1 transition-transform" />
            </h2>
            <span className="text-xs font-medium text-outline">Click index to trade ETF</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subheaderFilteredIndices.map((idx) => {
              const isUp = idx.changePercent >= 0;
              const flash = priceFlash[idx.ticker];

              return (
                <div
                  key={idx.ticker}
                  onClick={() => {
                    // Open detailed view for matching asset
                    const stockMatch = stocks.find((s) => s.symbol === idx.ticker);
                    if (stockMatch) {
                      setSelectedStock(stockMatch);
                    } else {
                      // Fallback generate stock representation
                      setSelectedStock({
                        symbol: idx.ticker,
                        name: idx.symbol,
                        exchange: "INDEX",
                        price: idx.price,
                        changePercent: idx.changePercent,
                        changeAmount: idx.price * (idx.changePercent / 100),
                        sparkline: idx.sparkline,
                        marketCap: "N/A",
                        volume: "N/A",
                        high: idx.price * 1.01,
                        low: idx.price * 0.99,
                        open: idx.price * 0.995,
                        category: "US stocks",
                        logoText: idx.badge,
                        logoBg: idx.badgeBg
                      });
                    }
                  }}
                  className={`p-6 border border-border-subtle rounded-xl hover:translate-y-[-2px] hover:shadow-md cursor-pointer transition-all duration-300 flex flex-col gap-4 relative overflow-hidden bg-white ${
                    flash === "up" ? "bg-emerald-50/70" : flash === "down" ? "bg-red-50/70" : ""
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-xs ${idx.badgeBg}`}>
                        {idx.badge}
                      </div>
                      <div>
                        <h3 className="font-headline font-bold text-base text-on-surface leading-tight">{idx.symbol}</h3>
                        <p className="text-xs text-outline font-medium">{idx.ticker}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-sans font-bold text-base text-on-surface tabular-nums">
                        {idx.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      <p className={`text-xs font-bold flex items-center justify-end gap-0.5 mt-0.5 ${isUp ? "text-market-up" : "text-market-down"}`}>
                        {isUp ? "+" : ""}
                        {idx.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  </div>

                  {/* SVG Sparkline Spark */}
                  <div className="h-16 w-full flex items-end">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        fill="none"
                        stroke={isUp ? "#089981" : "#F23645"}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        className="transition-all duration-500"
                        d={`M ${generateSparkPath(idx.sparkline, 100, 25)}`}
                      />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Split Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Movers Tabs and Custom Category Feed */}
          <div className="lg:col-span-8 space-y-12">
            {/* Market Movers Listings */}
            <section>
              <div className="flex items-center gap-6 border-b border-border-subtle mb-6 overflow-x-auto hide-scrollbar pb-0">
                {(["Highest volume", "Most volatile", "Stock gainers", "Stock losers"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveMoversTab(tab)}
                    className={`pb-4 text-xs font-bold transition-all whitespace-nowrap relative ${
                      activeMoversTab === tab
                        ? "text-on-surface border-b-2 border-on-surface font-extrabold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Table listings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
                {/* Headers */}
                <div className="hidden md:contents">
                  <div className="text-[10px] font-bold text-outline-variant uppercase py-1.5 px-1 tracking-wider">Symbol</div>
                  <div className="text-[10px] font-bold text-outline-variant uppercase py-1.5 px-1 text-right tracking-wider">Price &amp; Chg</div>
                </div>
                <div className="hidden md:contents">
                  <div className="text-[10px] font-bold text-outline-variant uppercase py-1.5 px-1 tracking-wider">Symbol</div>
                  <div className="text-[10px] font-bold text-outline-variant uppercase py-1.5 px-1 text-right tracking-wider">Price &amp; Chg</div>
                </div>

                {filteredMoversData.map((stk) => {
                  const isUp = stk.changePercent >= 0;
                  const isFav = favorites.includes(stk.symbol);
                  const flash = priceFlash[stk.symbol];

                  return (
                    <div
                      key={stk.symbol}
                      onClick={() => setSelectedStock(stk)}
                      className={`flex items-center justify-between py-3 border-b border-border-subtle hover:bg-surface-gray px-3 rounded-lg transition-all cursor-pointer group ${
                        flash === "up" ? "bg-emerald-50" : flash === "down" ? "bg-red-50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-[10px] shadow-3xs ${stk.logoBg}`}>
                          {stk.logoText}
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <p className="text-sm font-bold text-on-surface group-hover:text-action-blue transition-colors">
                              {stk.name}
                            </p>
                            {isFav && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                          </div>
                          <p className="text-xs text-outline font-medium uppercase">{stk.exchange}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold font-mono tabular-nums text-on-surface">
                          ${stk.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <p className={`text-xs font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                          {isUp ? "+" : ""}
                          {stk.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Toggle watch list info */}
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <button
                  onClick={() => setSearchOpen(true)}
                  className="text-xs text-action-blue font-bold hover:underline flex items-center gap-1"
                >
                  <Search className="w-3.5 h-3.5" /> Search all actively traded stocks
                </button>
                <p className="text-[10px] text-outline italic">Click any row to trade or view interactive chart analytics.</p>
              </div>
            </section>

            {/* Custom Category Focused list (Denser) */}
            <section className="bg-[#fafbff] border border-border-subtle rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-headline text-base font-bold text-on-surface capitalize">
                    {selectedCategory} Overview
                  </h3>
                  <p className="text-[11px] text-outline">Selected filter feeds</p>
                </div>
                <div className="text-xs font-bold text-action-blue flex items-center gap-1">
                  <span>Showing {mainStocksList.length} assets</span>
                </div>
              </div>

              <div className="space-y-3">
                {mainStocksList.map((stk) => {
                  const isUp = stk.changePercent >= 0;
                  const isFav = favorites.includes(stk.symbol);

                  return (
                    <div
                      key={stk.symbol}
                      onClick={() => setSelectedStock(stk)}
                      className="bg-white border border-border-subtle rounded-lg p-3 hover:border-action-blue cursor-pointer transition-all flex justify-between items-center"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-[10px] ${stk.logoBg}`}>
                          {stk.logoText}
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-on-surface">{stk.name}</span>
                            {isFav && <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />}
                          </div>
                          <span className="text-[10px] text-outline font-medium uppercase">{stk.symbol}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="hidden sm:block h-8 w-24">
                          <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none">
                            <path
                              fill="none"
                              stroke={isUp ? "#089981" : "#F23645"}
                              strokeWidth="1.2"
                              strokeLinecap="round"
                              d={`M ${generateSparkPath(stk.sparkline, 100, 20)}`}
                            />
                          </svg>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold font-mono text-on-surface tabular-nums">
                            ${stk.price.toLocaleString(undefined, { minimumFractionDigits: stk.isCrypto ? 2 : 2 })}
                          </p>
                          <p className={`text-[10px] font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                            {isUp ? "+" : ""}
                            {stk.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Crypto Market Cap ranking */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-headline text-lg font-bold text-on-surface">Crypto market cap ranking</h2>
                <span className="text-xs text-outline font-semibold">Updated Live</span>
              </div>
              <div className="border border-border-subtle rounded-xl overflow-hidden shadow-3xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-gray border-b border-border-subtle">
                      <tr>
                        <th className="px-6 py-4 font-sans text-[10px] font-bold text-outline-variant uppercase tracking-wider">
                          Symbol
                        </th>
                        <th className="px-6 py-4 font-sans text-[10px] font-bold text-outline-variant uppercase tracking-wider">
                          Price
                        </th>
                        <th className="px-6 py-4 font-sans text-[10px] font-bold text-outline-variant uppercase tracking-wider">
                          Chg %
                        </th>
                        <th className="px-6 py-4 font-sans text-[10px] font-bold text-outline-variant uppercase tracking-wider text-right">
                          Market Cap
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle bg-white">
                      {cryptoRankingStocks.map((stk) => {
                        const isUp = stk.changePercent >= 0;
                        const flash = priceFlash[stk.symbol];

                        return (
                          <tr
                            key={stk.symbol}
                            onClick={() => setSelectedStock(stk)}
                            className={`hover:bg-surface-gray transition-all cursor-pointer ${
                              flash === "up" ? "bg-emerald-50/50" : flash === "down" ? "bg-red-50/50" : ""
                            }`}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-black shadow-xs">
                                  {stk.logoText}
                                </div>
                                <div>
                                  <p className="font-bold text-sm text-[#171b26]">{stk.name}</p>
                                  <p className="text-[10px] text-outline font-semibold uppercase">{stk.symbol}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-sm text-on-surface tabular-nums">
                              ${stk.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className={`px-6 py-4 text-sm font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                              {isUp ? "+" : ""}
                              {stk.changePercent.toFixed(2)}%
                            </td>
                            <td className="px-6 py-4 text-right font-mono font-bold text-sm text-on-surface-variant">
                              {stk.marketCap}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Community & Calendar widgets */}
          <div className="lg:col-span-4 space-y-12">
            {/* My Active Watchlist Panel */}
            {watchlistStocks.length > 0 && (
              <aside className="bg-amber-50/10 border border-amber-200/50 rounded-xl p-6">
                <h3 className="font-headline font-bold text-base text-amber-900 flex items-center gap-1.5 mb-4">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  My Watchlist
                </h3>
                <div className="divide-y divide-border-subtle">
                  {watchlistStocks.map((stk) => {
                    const isUp = stk.changePercent >= 0;
                    return (
                      <div
                        key={stk.symbol}
                        onClick={() => setSelectedStock(stk)}
                        className="py-2.5 flex justify-between items-center cursor-pointer hover:bg-amber-50/30 rounded px-1.5 transition-all"
                      >
                        <div>
                          <span className="text-xs font-bold text-[#171b26]">{stk.symbol}</span>
                          <p className="text-[10px] text-outline">{stk.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold font-mono text-on-surface">
                            ${stk.price.toLocaleString(undefined, { minimumFractionDigits: stk.isCrypto ? 2 : 2 })}
                          </p>
                          <p className={`text-[10px] font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                            {isUp ? "+" : ""}
                            {stk.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </aside>
            )}

            {/* Community Trends Widget */}
            <aside className="bg-surface-gray rounded-xl p-6 border border-border-subtle">
              <h3 className="font-headline font-bold text-base text-on-surface flex items-center gap-1.5 mb-6">
                <Compass className="w-5 h-5 text-action-blue" />
                Community trends
              </h3>
              <div className="space-y-6">
                {communityTrends.slice(0, expandedTrends).map((trend, idx) => {
                  const isUp = trend.changePercent >= 0;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        // Attempt to select stock
                        const stockMatch = stocks.find((s) => s.symbol === trend.symbol);
                        if (stockMatch) {
                          setSelectedStock(stockMatch);
                        } else {
                          // generate popup or trade station info
                          alert(`Community Trade Idea: ${trend.name} (Vol: high)`);
                        }
                      }}
                      className="flex items-center gap-4 cursor-pointer hover:opacity-90 transition-all p-1 hover:bg-white rounded-lg"
                    >
                      <div className="relative">
                        <img className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover" src={trend.avatar} alt={trend.symbol} />
                        <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-gray ${isUp ? "bg-market-up" : "bg-market-down"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold text-on-surface truncate">{trend.symbol}</p>
                          <span className={`text-[11px] font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                            {isUp ? "+" : ""}
                            {trend.changePercent}%
                          </span>
                        </div>
                        <p className="text-xs text-outline truncate">{trend.name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {expandedTrends < communityTrends.length ? (
                <button
                  onClick={() => setExpandedTrends((p) => p + 2)}
                  className="mt-8 w-full py-2.5 border border-outline-variant rounded-lg font-bold text-xs hover:bg-white transition-colors"
                >
                  Show more
                </button>
              ) : (
                <button
                  onClick={() => setExpandedTrends(2)}
                  className="mt-8 w-full py-2.5 border border-outline-variant rounded-lg font-bold text-xs hover:bg-white transition-colors text-outline"
                >
                  Show less
                </button>
              )}
            </aside>

            {/* Earnings Calendar Widget */}
            <section className="bg-white border border-border-subtle rounded-xl p-6">
              <h3 className="font-headline font-bold text-base text-on-surface flex items-center gap-1.5 mb-6">
                <Calendar className="w-5 h-5 text-action-blue" />
                Earnings Calendar
              </h3>
              <div className="space-y-4">
                {earningsEvents.slice(0, expandedEarnings).map((ev, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      const match = stocks.find((s) => s.symbol === ev.symbol);
                      if (match) setSelectedStock(match);
                    }}
                    className="p-4 border border-border-subtle rounded-lg hover:border-action-blue transition-all cursor-pointer hover:shadow-2xs"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-extrabold text-outline uppercase tracking-wider">{ev.date}</span>
                      <span className="text-[10px] font-extrabold bg-action-blue/10 text-action-blue px-2 py-0.5 rounded">
                        {ev.symbol}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-[#171b26]">{ev.name}</p>
                    <div className="flex justify-between mt-3 text-xs">
                      <span className="text-outline">Estimate EPS</span>
                      <span className="font-bold text-on-surface">{ev.estimate}</span>
                    </div>
                  </div>
                ))}
              </div>

              {expandedEarnings < earningsEvents.length ? (
                <button
                  onClick={() => setExpandedEarnings((p) => p + 2)}
                  className="mt-6 text-action-blue font-bold text-xs hover:underline flex items-center gap-1"
                >
                  See all events <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setExpandedEarnings(2)}
                  className="mt-6 text-outline font-bold text-xs hover:underline"
                >
                  Collapse list
                </button>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Slide-over Profile Account Drawer */}
      <AnimatePresence>
        {profileOpen && (
          <div id="profile_drawer_backdrop" className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
            <motion.div
              id="profile_drawer_overlay_click"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setProfileOpen(false)}
            />

            <motion.div
              id="profile_drawer_content"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto z-10"
            >
              <div>
                <div className="flex justify-between items-center pb-4 border-b border-border-subtle mb-6">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-action-blue" />
                    <h3 className="font-headline font-bold text-lg text-on-surface">Simulated Account</h3>
                  </div>
                  <button
                    id="profile_close_btn"
                    onClick={() => setProfileOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-surface-gray text-outline"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Performance Summary Cards */}
                <div className="space-y-4 mb-6">
                  <div className="bg-surface-gray p-4 rounded-xl border border-border-subtle">
                    <p className="text-[10px] font-bold text-outline-variant uppercase">Net Portfolio Value</p>
                    <p className="font-headline font-extrabold text-2xl text-on-surface mt-1 tabular-nums">
                      ${portfolioSummary.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-3.5 rounded-lg border border-border-subtle">
                      <p className="text-[9px] font-bold text-outline uppercase">Cash Balance</p>
                      <p className="font-sans font-bold text-sm text-[#171b26] mt-1 tabular-nums">
                        ${portfolioBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="bg-white p-3.5 rounded-lg border border-border-subtle">
                      <p className="text-[9px] font-bold text-outline uppercase">Simulated P&L</p>
                      <p
                        className={`font-sans font-bold text-sm mt-1 tabular-nums ${
                          portfolioSummary.profitLoss >= 0 ? "text-market-up" : "text-market-down"
                        }`}
                      >
                        {portfolioSummary.profitLoss >= 0 ? "+" : ""}
                        ${portfolioSummary.profitLoss.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Portfolio Holdings list */}
                <div>
                  <h4 className="text-xs font-bold text-outline-variant uppercase tracking-wider mb-3">Positions List</h4>
                  {portfolioSummary.positionsCount === 0 ? (
                    <div className="p-8 text-center bg-surface-gray/30 rounded-xl border border-dashed border-border-subtle">
                      <p className="text-xs text-outline italic">No active holdings. Click on any asset above to place paper trades.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[40vh] overflow-y-auto">
                      {Object.entries(portfolioPositions).map(([sym, val]) => {
                        const pos = val as PortfolioPosition;
                        const stockMatch = stocks.find((s) => s.symbol === sym);
                        const currentPrice = stockMatch ? stockMatch.price : pos.avgBuyPrice;
                        const pl = (currentPrice - pos.avgBuyPrice) * pos.shares;

                        return (
                          <div
                            key={sym}
                            onClick={() => {
                              if (stockMatch) {
                                setSelectedStock(stockMatch);
                                setProfileOpen(false);
                              }
                            }}
                            className="bg-white border border-border-subtle rounded-lg p-3 hover:border-action-blue cursor-pointer transition-all flex justify-between items-center"
                          >
                            <div>
                              <p className="text-xs font-bold text-[#171b26]">{sym}</p>
                              <p className="text-[10px] text-outline">
                                {pos.shares} units @ ${pos.avgBuyPrice.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-on-surface tabular-nums">
                                ${(pos.shares * currentPrice).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </p>
                              <p className={`text-[10px] font-bold ${pl >= 0 ? "text-market-up" : "text-market-down"}`}>
                                {pl >= 0 ? "+" : ""}
                                ${pl.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Reset simulator option */}
              <div className="border-t border-border-subtle pt-4 mt-6">
                <button
                  onClick={() => {
                    if (confirm("Reset paper trading simulator balance to $100,000 cash?")) {
                      setPortfolioBalance(100000);
                      setPortfolioPositions({});
                      alert("Portfolio successfully reset.");
                    }
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-lg transition-colors"
                >
                  Reset Balance to $100,000 USD
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* slide-over About Panel */}
      <AnimatePresence>
        {aboutOpen && (
          <div id="about_drawer_backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div
              id="about_window"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-md w-full rounded-xl border border-border-subtle shadow-2xl p-6 relative overflow-hidden"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-headline font-bold text-lg text-on-surface flex items-center gap-1.5">
                  <BookOpen className="w-5 h-5 text-action-blue" />
                  About Precision Markets
                </h3>
                <button onClick={() => setAboutOpen(false)} className="p-1 rounded-md hover:bg-surface-gray text-outline">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-on-surface-variant leading-relaxed">
                <p>
                  <strong>Precision Markets</strong> is an advanced client-side terminal simulator inspired by the elegant interface of TradingView.
                </p>
                <p>
                  Built as a stateful React application, it features dynamic sparklines, real-time price updates, search palettes, and a fully functional paper trading engine.
                </p>
                <div className="bg-surface-gray p-3.5 rounded-lg border border-border-subtle my-3">
                  <h4 className="font-bold text-on-surface flex items-center gap-1 text-[11px] uppercase tracking-wider mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-action-blue" /> Key Features
                  </h4>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Dynamic SVG Sparklines plotted responsively.</li>
                    <li>Hotkeys (`Ctrl+K`) for Spotlight terminal searching.</li>
                    <li>Virtual currency ledger to practice purchasing stock options.</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setAboutOpen(false)}
                className="mt-6 w-full bg-action-blue text-white font-bold text-xs py-2.5 rounded-lg transition-all"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Stock Detail Modal overlay */}
      {selectedStock && (
        <StockDetailModal
          stock={selectedStock}
          isOpen={!!selectedStock}
          onClose={() => setSelectedStock(null)}
          isFavorited={favorites.includes(selectedStock.symbol)}
          onToggleFavorite={toggleFavorite}
          portfolio={{
            balance: portfolioBalance,
            positions: portfolioPositions,
            trade: handleTrade
          }}
        />
      )}

      {/* Spotlight Command Search Palette modal overlay */}
      <SearchPalette
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        allStocks={stocks}
        allIndices={indices}
        favorites={favorites}
        onSelectStock={(stk) => setSelectedStock(stk)}
      />

      {/* Footer Area */}
      <footer className="bg-surface-gray border-t border-border-subtle pt-16 pb-8 mt-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-16">
            <div>
              <h4 className="font-bold text-xs text-on-surface mb-6 uppercase tracking-wider">Products</h4>
              <ul className="space-y-3">
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Supercharts
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Pine Script
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Stock Screener
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface mb-6 uppercase tracking-wider">Community</h4>
              <ul className="space-y-3">
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Ideas
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Scripts
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    House Rules
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface mb-6 uppercase tracking-wider">Company</h4>
              <ul className="space-y-3">
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    About
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Features
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface mb-6 uppercase tracking-wider">Markets</h4>
              <ul className="space-y-3">
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Stocks
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Crypto
                  </a>
                </li>
                <li>
                  <a className="text-xs text-on-surface-variant hover:text-action-blue hover:underline" href="#">
                    Forex
                  </a>
                </li>
              </ul>
            </div>
            <div className="col-span-2 lg:col-span-2">
              <div className="bg-white p-6 rounded-xl border border-border-subtle shadow-3xs">
                <h4 className="font-bold text-sm text-[#171b26] mb-2">Join 50M+ traders</h4>
                <p className="text-xs text-on-surface-variant mb-4">
                  Get the best market data and analysis tools on the web.
                </p>
                <button
                  onClick={() => {
                    alert("Welcome! You are pre-enrolled with a $100,000 paper trading simulation account. Open any asset card to start testing strategies.");
                  }}
                  className="bg-action-blue text-white w-full py-3 rounded-lg font-bold text-xs hover:opacity-95 transition-all shadow-sm"
                >
                  Get started for free
                </button>
              </div>
            </div>
          </div>

          {/* Copyright Row */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-border-subtle pt-8">
            <div className="flex items-center gap-6">
              <span className="font-headline text-lg font-black text-on-surface">TV</span>
              <p className="text-xs text-on-surface-variant">© 2026 TradingView, Inc. Simulated Clone built for AI Studio.</p>
            </div>
            <div className="flex gap-6">
              <a className="text-xs text-outline hover:text-action-blue font-medium" href="#">
                Share
              </a>
              <a className="text-xs text-outline hover:text-action-blue font-medium" href="#">
                RSS Feed
              </a>
              <a className="text-xs text-outline hover:text-action-blue font-medium" href="#">
                Support
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
