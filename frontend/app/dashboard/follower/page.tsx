"use client"

import { useEffect, useState } from "react"
import { PnLWidget } from "@/components/dashboard/PnLWidget"
import { CandlestickChart } from "@/components/charts/CandlestickChart"

interface CopiedTrade {
  id: string
  symbol: string
  type: string
  entry: number
  current: number
  pnl: number
  trader: string
}

export default function FollowerDashboard() {
  const [trades, setTrades] = useState<CopiedTrade[]>([])

  useEffect(() => {
    const savedTrades = JSON.parse(localStorage.getItem("follower_holdings") || "[]")
    if (savedTrades.length === 0) {
      const dummyData = [
        { id: '1', symbol: 'AAPL', type: 'BUY', entry: 150.20, current: 152.45, pnl: 225.00, trader: 'Trader_X82' },
        { id: '2', symbol: 'TSLA', type: 'SELL', entry: 240.50, current: 238.10, pnl: 120.00, trader: 'Trader_A91' }
      ]
      setTrades(dummyData)
      localStorage.setItem("follower_holdings", JSON.stringify(dummyData))
    } else {
      setTrades(savedTrades)
    }
  }, [])

  const handleSell = (id: string) => {
    const updatedTrades = trades.filter(t => t.id !== id)
    setTrades(updatedTrades)
    localStorage.setItem("follower_holdings", JSON.stringify(updatedTrades))
    alert("Stock sold successfully!")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Follower Dashboard</h1>
        <div className="flex items-center gap-4">
          <PnLWidget />
          <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2">
            <p className="text-xs text-slate-400">Account Balance</p>
            <p className="font-mono font-bold text-white">$10,450.00</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-6">
          <CandlestickChart symbol="AAPL" />
          
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-4 font-bold text-slate-200">Copied Trades</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3">Symbol</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Entry</th>
                    <th className="pb-3">Current</th>
                    <th className="pb-3">P&L</th>
                    <th className="pb-3">Trader</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {trades.length === 0 ? (
                     <tr>
                      <td colSpan={7} className="py-4 text-center text-slate-500">No active trades. Go to Market to copy trades.</td>
                    </tr>
                  ) : (
                    trades.map((trade) => (
                      <tr key={trade.id} className="border-b border-slate-800/50">
                        <td className="py-3 font-medium text-white">{trade.symbol}</td>
                        <td className={`py-3 ${trade.type === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>{trade.type}</td>
                        <td className="py-3">${trade.entry.toFixed(2)}</td>
                        <td className="py-3">${trade.current.toFixed(2)}</td>
                        <td className={`py-3 ${trade.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                        </td>
                        <td className="py-3">{trade.trader}</td>
                        <td className="py-3">
                          <button 
                            onClick={() => handleSell(trade.id)}
                            className="rounded bg-red-500/10 px-3 py-1 text-xs font-bold text-red-500 hover:bg-red-500/20"
                          >
                            SELL
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-4 font-bold text-slate-200">Active Copied Traders</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-blue-600/20 text-blue-500 flex items-center justify-center text-xs font-bold">T1</div>
                  <div>
                    <p className="text-sm font-medium text-white">Trader_X82</p>
                    <p className="text-xs text-green-500">+12.5% this week</p>
                  </div>
                </div>
                <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs text-green-500">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-purple-600/20 text-purple-500 flex items-center justify-center text-xs font-bold">T2</div>
                  <div>
                    <p className="text-sm font-medium text-white">Trader_A91</p>
                    <p className="text-xs text-green-500">+8.2% this week</p>
                  </div>
                </div>
                <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs text-green-500">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
