"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import StockChart from "@/components/StockChart"

const POPULAR_STOCKS = [
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corp.' },
  { symbol: 'BTC', name: 'Bitcoin' },
]

export default function MarketPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSymbol, setSelectedSymbol] = useState('TSLA')

  const filteredStocks = POPULAR_STOCKS.filter(stock =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Market</h1>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <input 
          type="text"
          placeholder="Search stocks (TSLA, AAPL, BTC...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Popular Stocks */}
      {searchQuery && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h3 className="text-sm font-medium text-slate-400 mb-3">Search Results</h3>
          <div className="space-y-2">
            {filteredStocks.length > 0 ? (
              filteredStocks.map(stock => (
                <button
                  key={stock.symbol}
                  onClick={() => {
                    setSelectedSymbol(stock.symbol)
                    setSearchQuery('')
                  }}
                  className="w-full flex items-center justify-between rounded-lg bg-slate-950/50 p-3 hover:bg-slate-800 transition-colors"
                >
                  <div className="text-left">
                    <div className="font-mono font-bold">{stock.symbol}</div>
                    <div className="text-sm text-slate-400">{stock.name}</div>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-4 text-slate-500">No stocks found</div>
            )}
          </div>
        </div>
      )}

      {/* Quick Select */}
      <div className="flex gap-2 flex-wrap">
        {POPULAR_STOCKS.map(stock => (
          <button
            key={stock.symbol}
            onClick={() => setSelectedSymbol(stock.symbol)}
            className={`px-4 py-2 rounded-lg font-mono font-medium transition-all ${
              selectedSymbol === stock.symbol
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {stock.symbol}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <StockChart symbol={selectedSymbol} />
      </div>

      {/* Info */}
      <div className="rounded-xl border border-yellow-800 bg-yellow-950/30 p-4">
        <p className="text-sm text-yellow-200">
          <strong>Note:</strong> Charts show simulated market data for demo purposes. In production, this would connect to a real market data API like Alpha Vantage or Polygon.io.
        </p>
      </div>
    </div>
  )
}
