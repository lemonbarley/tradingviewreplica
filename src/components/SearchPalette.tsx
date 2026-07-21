import React, { useState, useEffect, useRef } from "react";
import { StockItem, IndexItem } from "../types";
import { Search, X, Star, Sparkles, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  allStocks: StockItem[];
  allIndices: IndexItem[];
  onSelectStock: (stock: StockItem) => void;
  favorites: string[];
}

export default function SearchPalette({
  isOpen,
  onClose,
  allStocks,
  allIndices,
  onSelectStock,
  favorites
}: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery("");
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Combined search results
  const filteredStocks = allStocks.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
  );

  const filteredIndices = allIndices.filter(
    (idx) =>
      idx.symbol.toLowerCase().includes(query.toLowerCase()) ||
      idx.ticker.toLowerCase().includes(query.toLowerCase())
  );

  const hasResults = filteredStocks.length > 0 || filteredIndices.length > 0;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="search_palette_overlay" className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-xs pt-20 px-4">
        {/* Click background to close */}
        <motion.div
          id="search_bg_click"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Search Panel Box */}
        <motion.div
          id="search_box"
          initial={{ scale: 0.97, y: -10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.97, y: -10, opacity: 0 }}
          className="bg-white w-full max-w-2xl rounded-xl border border-border-subtle shadow-2xl overflow-hidden z-10 flex flex-col max-h-[65vh]"
        >
          {/* Input Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle bg-surface-gray/30">
            <Search className="w-5 h-5 text-outline group-focus-within:text-action-blue" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search markets, tickers, or company names... (Esc to close)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent border-none text-sm text-on-surface focus:outline-none focus:ring-0 placeholder-outline-variant font-medium py-1"
            />
            {query && (
              <button
                id="clear_query_btn"
                onClick={() => setQuery("")}
                className="p-1 rounded-md hover:bg-surface-gray transition-colors text-outline"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <span className="hidden sm:inline-block px-2 py-0.5 border border-border-subtle bg-white text-[10px] font-bold text-outline rounded shadow-2xs">
              ESC
            </span>
          </div>

          {/* Results Area */}
          <div className="flex-1 overflow-y-auto p-2">
            {!hasResults ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-[#171b26] mb-1">No matches found for "{query}"</p>
                <p className="text-xs text-outline">Double check the spelling or search using standard abbreviations.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Indices Section */}
                {filteredIndices.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-outline-variant uppercase px-3 py-1 tracking-wider">Indices</h4>
                    <div className="space-y-0.5 mt-1">
                      {filteredIndices.map((idx) => {
                        const isUp = idx.changePercent >= 0;
                        return (
                          <div
                            key={idx.ticker}
                            onClick={() => {
                              // map index to standard stock interface so detail modal handles it easily
                              onSelectStock({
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
                              onClose();
                            }}
                            className="flex justify-between items-center px-3 py-2.5 rounded-lg hover:bg-surface-gray transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] text-white ${idx.badgeBg}`}>
                                {idx.badge}
                              </span>
                              <div>
                                <p className="text-xs font-bold group-hover:text-action-blue transition-colors text-on-surface">{idx.symbol}</p>
                                <p className="text-[10px] text-outline">{idx.ticker}</p>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                              <div>
                                <p className="text-xs font-bold font-mono tabular-nums text-on-surface">${idx.price.toLocaleString()}</p>
                                <p className={`text-[10px] font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                                  {isUp ? "+" : ""}{idx.changePercent.toFixed(2)}%
                                </p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-outline opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Stocks & Crypto Section */}
                {filteredStocks.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-outline-variant uppercase px-3 py-1 tracking-wider">Stocks & Crypto Assets</h4>
                    <div className="space-y-0.5 mt-1">
                      {filteredStocks.map((stock) => {
                        const isUp = stock.changePercent >= 0;
                        const isFav = favorites.includes(stock.symbol);
                        return (
                          <div
                            key={stock.symbol}
                            onClick={() => {
                              onSelectStock(stock);
                              onClose();
                            }}
                            className="flex justify-between items-center px-3 py-2.5 rounded-lg hover:bg-surface-gray transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-8 h-8 rounded flex items-center justify-center font-bold text-[10px] ${stock.logoBg}`}>
                                {stock.logoText}
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs font-bold group-hover:text-action-blue transition-colors text-on-surface">{stock.name}</p>
                                  {isFav && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                                  {stock.isCrypto && (
                                    <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 px-1.5 py-0.25 rounded-sm">
                                      Crypto
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-outline">{stock.exchange}</p>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                              <div>
                                <p className="text-xs font-bold font-mono tabular-nums text-on-surface">
                                  ${stock.price.toLocaleString(undefined, { minimumFractionDigits: stock.isCrypto ? 2 : 2 })}
                                </p>
                                <p className={`text-[10px] font-bold ${isUp ? "text-market-up" : "text-market-down"}`}>
                                  {isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%
                                </p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-outline opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Shortcuts hint */}
          <div className="px-4 py-2 border-t border-border-subtle bg-surface-gray/50 flex justify-between items-center text-[10px] text-outline font-medium">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-action-blue" />
              Click any stock to open chart terminal & paper trading panel
            </span>
            <span>Ctrl + K opens search anywhere</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
