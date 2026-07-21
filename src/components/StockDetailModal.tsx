import React, { useState, useMemo, useEffect } from "react";
import { StockItem, PortfolioPosition } from "../types";
import { X, Star, TrendingUp, TrendingDown, Wallet, ShoppingCart, Percent, DollarSign, Activity } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StockDetailModalProps {
  stock: StockItem;
  isOpen: boolean;
  onClose: () => void;
  isFavorited: boolean;
  onToggleFavorite: (symbol: string) => void;
  portfolio: {
    balance: number;
    positions: Record<string, PortfolioPosition>;
    trade: (symbol: string, shares: number, price: number, isBuy: boolean) => boolean;
  };
}

type TimeRange = "1D" | "1W" | "1M" | "1Y";

export default function StockDetailModal({
  stock,
  isOpen,
  onClose,
  isFavorited,
  onToggleFavorite,
  portfolio
}: StockDetailModalProps) {
  const [selectedRange, setSelectedRange] = useState<TimeRange>("1D");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tradeShares, setTradeShares] = useState<number>(5);
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Generate historical prices based on selected range
  const chartData = useMemo(() => {
    const base = stock.sparkline;
    let multiplier = 1;
    let length = base.length;

    switch (selectedRange) {
      case "1W":
        multiplier = 1.05;
        length = base.length * 1.5;
        break;
      case "1M":
        multiplier = 1.15;
        length = base.length * 2.5;
        break;
      case "1Y":
        multiplier = 1.4;
        length = base.length * 4;
        break;
      default:
        multiplier = 1;
        length = base.length;
    }

    // Generate smooth walk
    const result: { price: number; time: string }[] = [];
    let currentPrice = stock.price / multiplier;
    
    for (let i = 0; i < length; i++) {
      const fraction = i / (length - 1);
      // Sine wave plus random walk to make it look like a real chart
      const wave = Math.sin(fraction * Math.PI * 2.5) * (stock.price * 0.05);
      const randomFactor = (Math.sin(i * 1.7) * Math.cos(i * 0.9) * 0.015) * stock.price;
      const walkPrice = currentPrice + (fraction * (stock.price - currentPrice)) + wave + randomFactor;
      
      let dateStr = "";
      if (selectedRange === "1D") {
        const hr = Math.floor(9 + (fraction * 7.5));
        const min = Math.floor((fraction * 7.5 * 60) % 60);
        dateStr = `${hr.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;
      } else if (selectedRange === "1W") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const dayIdx = Math.floor(fraction * 5);
        dateStr = `${days[dayIdx]} ${9 + (i % 3) * 3}:00`;
      } else if (selectedRange === "1M") {
        dateStr = `Jul ${Math.floor(1 + fraction * 30)}`;
      } else {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        dateStr = `${months[Math.floor(fraction * 11)]} 26`;
      }

      result.push({
        price: Number(walkPrice.toFixed(stock.isCrypto ? 2 : 2)),
        time: dateStr
      });
    }

    // Always make the last point match the live price
    if (result.length > 0) {
      result[result.length - 1].price = stock.price;
    }

    return result;
  }, [stock.price, stock.sparkline, selectedRange, stock.isCrypto]);

  const currentHoveredPoint = hoverIndex !== null ? chartData[hoverIndex] : null;
  const currentPriceDisplay = currentHoveredPoint ? currentHoveredPoint.price : stock.price;

  const currentPosition = portfolio.positions[stock.symbol];
  const holdingShares = currentPosition ? currentPosition.shares : 0;
  const avgBuyPrice = currentPosition ? currentPosition.avgBuyPrice : 0;
  
  // Calculate Profit and Loss (P&L)
  const unrealizedPL = useMemo(() => {
    if (holdingShares === 0) return 0;
    return (stock.price - avgBuyPrice) * holdingShares;
  }, [holdingShares, avgBuyPrice, stock.price]);

  const isUp = stock.changePercent >= 0;

  // Render SVG Line Path
  const svgDimensions = { width: 500, height: 180 };
  const points = useMemo(() => {
    if (chartData.length === 0) return "";
    const prices = chartData.map(d => d.price);
    const min = Math.min(...prices) * 0.995;
    const max = Math.max(...prices) * 1.005;
    const range = max - min || 1;

    return chartData.map((d, index) => {
      const x = (index / (chartData.length - 1)) * svgDimensions.width;
      const y = svgDimensions.height - ((d.price - min) / range) * svgDimensions.height;
      return `${x},${y}`;
    }).join(" ");
  }, [chartData, svgDimensions.width, svgDimensions.height]);

  const fillPoints = useMemo(() => {
    if (points === "") return "";
    return `${points} ${svgDimensions.width},${svgDimensions.height} 0,${svgDimensions.height}`;
  }, [points, svgDimensions.width, svgDimensions.height]);

  const handleTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (tradeShares <= 0) {
      setNotification({ message: "Please enter a valid amount of shares.", type: "error" });
      return;
    }

    const isBuy = tradeType === "buy";
    const success = portfolio.trade(stock.symbol, tradeShares, stock.price, isBuy);

    if (success) {
      setNotification({
        message: `Successfully ${isBuy ? "bought" : "sold"} ${tradeShares} ${stock.symbol}!`,
        type: "success"
      });
    } else {
      setNotification({
        message: isBuy ? "Insufficient funds to execute order." : "Insufficient shares in your portfolio.",
        type: "error"
      });
    }
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="stock_detail_modal_container" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        {/* Background Overlay */}
        <motion.div
          id="modal_overlay_background"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          id="modal_window"
          initial={{ scale: 0.95, y: 15, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 15, opacity: 0 }}
          className="relative bg-white text-[#171b26] w-full max-w-4xl rounded-xl border border-border-subtle shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row h-[90vh] md:h-auto max-h-[90vh]"
        >
          {/* Main Chart and Metrics Area (Left/Top) */}
          <div id="modal_left_pane" className="flex-1 p-6 md:p-8 overflow-y-auto border-b md:border-b-0 md:border-r border-border-subtle">
            {/* Header / Info Row */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-black text-sm shadow-xs ${stock.logoBg}`}>
                  {stock.logoText}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline font-bold text-2xl tracking-tight leading-none text-[#171b26]">{stock.name}</h2>
                    <button
                      id="favorite_star_btn"
                      onClick={() => onToggleFavorite(stock.symbol)}
                      className={`p-1.5 rounded-full hover:bg-surface-gray transition-colors ${
                        isFavorited ? "text-amber-500 fill-amber-500" : "text-outline hover:text-on-surface"
                      }`}
                    >
                      <Star className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-outline-variant uppercase tracking-wide mt-1">{stock.exchange}</p>
                </div>
              </div>

              <div className="text-right">
                <div className="font-headline font-bold text-3xl tracking-tight text-on-surface tabular-nums">
                  ${currentPriceDisplay.toLocaleString(undefined, { minimumFractionDigits: stock.isCrypto ? 2 : 2 })}
                </div>
                <div className={`flex items-center gap-1 justify-end font-semibold text-sm mt-1 ${isUp ? "text-market-up" : "text-market-down"}`}>
                  {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{isUp ? "+" : ""}{stock.changeAmount.toLocaleString(undefined, { minimumFractionDigits: stock.isCrypto ? 2 : 2 })}</span>
                  <span>({isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%)</span>
                </div>
              </div>
            </div>

            {/* Range Selectors & Timeline Info */}
            <div className="flex justify-between items-center bg-surface-gray rounded-lg p-1.5 mb-6">
              <div className="flex gap-1">
                {(["1D", "1W", "1M", "1Y"] as TimeRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => setSelectedRange(range)}
                    className={`px-3 py-1.5 rounded-md font-sans text-xs font-bold transition-all ${
                      selectedRange === range
                        ? "bg-white text-action-blue shadow-xs"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
              <div className="text-xs text-outline font-medium">
                {currentHoveredPoint ? (
                  <span>Hover: <strong className="text-on-surface">${currentHoveredPoint.price}</strong> at {currentHoveredPoint.time}</span>
                ) : (
                  <span>Move mouse over chart to inspect timeline</span>
                )}
              </div>
            </div>

            {/* SVG Chart */}
            <div
              id="detail_chart_stage"
              className="relative w-full h-48 bg-[#fafaff] rounded-lg border border-border-subtle p-2 cursor-crosshair overflow-hidden group mb-6"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const xFraction = (e.clientX - rect.left) / rect.width;
                const pointIdx = Math.min(
                  chartData.length - 1,
                  Math.max(0, Math.floor(xFraction * chartData.length))
                );
                setHoverIndex(pointIdx);
              }}
              onMouseLeave={() => setHoverIndex(null)}
            >
              {/* Vertical Crosshair Line */}
              {hoverIndex !== null && (
                <div
                  className="absolute top-0 bottom-0 border-l border-dashed border-outline-variant pointer-events-none"
                  style={{ left: `${(hoverIndex / (chartData.length - 1)) * 100}%` }}
                />
              )}

              <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`} preserveAspectRatio="none">
                {/* Gradient Area Fill */}
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isUp ? "#089981" : "#F23645"} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={isUp ? "#089981" : "#F23645"} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <polygon points={fillPoints} fill="url(#chartGradient)" />

                {/* Main Trend Line */}
                <polyline
                  fill="none"
                  stroke={isUp ? "#089981" : "#F23645"}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />

                {/* Active Tooltip Dot */}
                {hoverIndex !== null && (
                  <circle
                    cx={`${(hoverIndex / (chartData.length - 1)) * svgDimensions.width}`}
                    cy={`${svgDimensions.height - ((chartData[hoverIndex].price - Math.min(...chartData.map(d => d.price))) / (Math.max(...chartData.map(d => d.price)) - Math.min(...chartData.map(d => d.price)) || 1)) * svgDimensions.height}`}
                    r="5"
                    fill={isUp ? "#089981" : "#F23645"}
                    stroke="#ffffff"
                    strokeWidth="2"
                    className="shadow-md"
                  />
                )}
              </svg>
            </div>

            {/* Key Metrics Grid */}
            <div>
              <h4 className="font-headline font-semibold text-sm text-outline uppercase tracking-wider mb-3">Key Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-surface-gray/50 rounded-xl p-4 border border-border-subtle">
                <div>
                  <p className="text-[11px] font-semibold text-outline-variant uppercase">Open</p>
                  <p className="font-sans font-bold text-[#171b26] mt-0.5 tabular-nums">${stock.open.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-outline-variant uppercase">High</p>
                  <p className="font-sans font-bold text-market-up mt-0.5 tabular-nums">${stock.high.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-outline-variant uppercase">Low</p>
                  <p className="font-sans font-bold text-market-down mt-0.5 tabular-nums">${stock.low.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-outline-variant uppercase">Market Cap</p>
                  <p className="font-sans font-bold text-[#171b26] mt-0.5 tabular-nums">{stock.marketCap}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Paper Trading Panel (Right/Bottom) */}
          <div id="modal_right_pane" className="w-full md:w-80 bg-surface-gray/40 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Title Section */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-headline font-semibold text-lg text-on-surface flex items-center gap-2">
                  <Activity className="w-5 h-5 text-action-blue" />
                  Trading Terminal
                </h3>
                <button
                  id="close_modal_x_btn"
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-surface-gray transition-colors text-outline-variant hover:text-on-surface"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Notification Banner */}
              <AnimatePresence>
                {notification && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`p-3 rounded-lg text-xs font-semibold mb-4 border ${
                      notification.type === "success"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                        : "bg-red-50 text-red-800 border-red-100"
                    }`}
                  >
                    {notification.message}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Virtual Wealth Balance Card */}
              <div className="bg-white rounded-xl p-4 border border-border-subtle mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-outline-variant uppercase flex items-center gap-1">
                    <Wallet className="w-3.5 h-3.5 text-action-blue" /> Cash Balance
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Simulator Active</span>
                </div>
                <p className="font-headline font-bold text-xl text-on-surface mt-1.5 tabular-nums">
                  ${portfolio.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* Existing Holding Position */}
              <div className="bg-white rounded-xl p-4 border border-border-subtle mb-6">
                <span className="text-[11px] font-bold text-outline-variant uppercase flex items-center gap-1 mb-2">
                  <ShoppingCart className="w-3.5 h-3.5 text-action-blue" /> Your Position
                </span>
                {holdingShares > 0 ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-outline">Held Shares:</span>
                      <strong className="text-on-surface">{holdingShares} units</strong>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-outline">Avg Buy Price:</span>
                      <strong className="text-on-surface">${avgBuyPrice.toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-xs border-t border-border-subtle pt-2 mt-1">
                      <span className="text-outline">Current Value:</span>
                      <strong className="text-on-surface">${(holdingShares * stock.price).toFixed(2)}</strong>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-outline">Unrealized P&L:</span>
                      <strong className={unrealizedPL >= 0 ? "text-market-up" : "text-market-down"}>
                        {unrealizedPL >= 0 ? "+" : ""}${unrealizedPL.toFixed(2)}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-outline italic">No active holdings. Enter a trade below to start paper trading.</p>
                )}
              </div>

              {/* Order Form */}
              <form onSubmit={handleTrade} className="space-y-4">
                <div className="flex bg-surface-gray rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setTradeType("buy")}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all ${
                      tradeType === "buy" ? "bg-white text-market-up shadow-xs" : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeType("sell")}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all ${
                      tradeType === "sell" ? "bg-white text-market-down shadow-xs" : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    SELL
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-outline-variant uppercase mb-1.5">Shares / Units</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={tradeShares}
                      onChange={(e) => setTradeShares(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-white border border-border-subtle rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-action-blue font-bold tabular-nums"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-outline font-bold uppercase">{stock.symbol}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-border-subtle pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-outline">
                    <span>Rate:</span>
                    <span>${stock.price.toFixed(2)} USD</span>
                  </div>
                  <div className="flex justify-between font-bold text-on-surface text-sm">
                    <span>Estimated Total:</span>
                    <span className="tabular-nums">${(tradeShares * stock.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full text-white font-bold text-sm py-3 rounded-lg shadow-sm transition-all focus:outline-none hover:opacity-95 ${
                    tradeType === "buy" ? "bg-market-up" : "bg-market-down"
                  }`}
                >
                  Confirm {tradeType === "buy" ? "Buy Order" : "Sell Order"}
                </button>
              </form>
            </div>

            <div className="mt-6 text-[10px] text-outline text-center leading-relaxed">
              Paper trading simulations are client-side only. Trading balance is stored locally in your browser. No real assets are risked.
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
