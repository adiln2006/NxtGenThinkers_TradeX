"use client"

import { useEffect, useState } from "react"
import { CandlestickChart } from "@/components/charts/CandlestickChart"
import { Brain, Zap, Play } from "lucide-react"

interface TradeSuggestion {
  symbol: string
  action: 'BUY' | 'SELL'
  confidence: number
  reasoning: string
  entryPrice: number
  targetPrice: number
  stopLoss: number
}

export default function FollowerMarketPage() {
  const [suggestion, setSuggestion] = useState<TradeSuggestion | null>(null)
  const [loading, setLoading] = useState(false)
  const [autoTrading, setAutoTrading] = useState(false)

  useEffect(() => {
    const selectedTradersStr = localStorage.getItem("selectedTraders")
    if (selectedTradersStr) {
      const traders = JSON.parse(selectedTradersStr)
      fetchSuggestion(traders)
    } else {
      // Default fetch with empty list if came directly
      fetchSuggestion([])
    }
  }, [])

  const fetchSuggestion = async (traders: any[]) => {
    setLoading(true)
    try {
      const res = await fetch("http://localhost:3001/mock-data/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ traders })
      })
      const data = await res.json()
      setSuggestion(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAutoTrade = () => {
    if (!suggestion) return
    setAutoTrading(true)
    
    setTimeout(() => {
      const newTrade = {
        id: Date.now().toString(),
        symbol: suggestion.symbol,
        type: suggestion.action,
        entry: suggestion.entryPrice,
        current: suggestion.entryPrice, // Start at entry
        pnl: 0,
        trader: "AI_Agent"
      }

      const existingHoldings = JSON.parse(localStorage.getItem("follower_holdings") || "[]")
      localStorage.setItem("follower_holdings", JSON.stringify([...existingHoldings, newTrade]))

      alert(`Trade executed automatically: ${suggestion.action} ${suggestion.symbol} at $${suggestion.entryPrice.toFixed(2)}`)
      setAutoTrading(false)
    }, 2000)
  }

  const handleManualTrade = (type: 'BUY' | 'SELL') => {
    // For manual trade, we'll just use dummy values for now or read from inputs if we wired them up fully
    // For MVP speed, let's assume buying AAPL at current market price
    const symbol = "AAPL" 
    const price = 150.00
    
    if (type === 'BUY') {
       const newTrade = {
        id: Date.now().toString(),
        symbol: symbol,
        type: 'BUY',
        entry: price,
        current: price,
        pnl: 0,
        trader: "Manual"
      }
      const existingHoldings = JSON.parse(localStorage.getItem("follower_holdings") || "[]")
      localStorage.setItem("follower_holdings", JSON.stringify([...existingHoldings, newTrade]))
      alert(`Stock bought: ${symbol} @ $${price}`)
    } else {
       alert("Sell functionality from Market page is not fully implemented. Please sell from Dashboard.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Market & AI Analysis</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
             <input 
               type="text" 
               placeholder="Search symbol (e.g. AAPL)..." 
               className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
             />
          </div>
          <CandlestickChart symbol={suggestion?.symbol || "AAPL"} />
        </div>

        {/* AI Suggestion Panel & Manual Trade */}
        <div className="space-y-6">
          {/* AI Panel */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600/20 text-purple-500">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-white">AI Trade Agent</h3>
                <p className="text-xs text-slate-400">Powered by Top Trader Analysis</p>
              </div>
            </div>

            {loading ? (
              <div className="flex h-40 items-center justify-center text-slate-400">
                Analyzing market data...
              </div>
            ) : suggestion ? (
              <div className="space-y-6">
                <div className="rounded-lg bg-slate-950 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold text-white">{suggestion.symbol}</span>
                    <span className={`rounded px-2 py-1 text-xs font-bold ${suggestion.action === 'BUY' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                      {suggestion.action}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span>Confidence: <span className="text-white">{suggestion.confidence.toFixed(1)}%</span></span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Entry Price</span>
                    <span className="text-white">${suggestion.entryPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target</span>
                    <span className="text-green-500">${suggestion.targetPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Stop Loss</span>
                    <span className="text-red-500">${suggestion.stopLoss.toFixed(2)}</span>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-800/50 p-3 text-xs text-slate-300">
                  {suggestion.reasoning}
                </div>

                <button
                  onClick={handleAutoTrade}
                  disabled={autoTrading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 font-bold text-white hover:from-purple-700 hover:to-blue-700 disabled:opacity-50"
                >
                  {autoTrading ? (
                    "Executing..."
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Auto Execute Trade
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center text-slate-400">
                No suggestion available.
              </div>
            )}
          </div>

          {/* Manual Trade Panel */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-4 font-bold text-slate-200">Manual Trade</h3>
            <div className="flex gap-2 mb-4">
              <button onClick={() => handleManualTrade('BUY')} className="flex-1 rounded-lg bg-green-600 py-2 text-sm font-bold text-white hover:bg-green-700">BUY</button>
              <button onClick={() => handleManualTrade('SELL')} className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-700">SELL</button>
            </div>
            <div className="space-y-3">
              <input type="number" placeholder="Quantity" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:outline-none" />
              <input type="number" placeholder="Price" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:outline-none" />
              <button onClick={() => handleManualTrade('BUY')} className="w-full rounded-lg bg-slate-700 py-2 font-bold text-white hover:bg-slate-600">Place Order</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
