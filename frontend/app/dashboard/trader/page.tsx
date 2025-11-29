"use client"

import { useEffect, useState } from "react"
import { PnLWidget } from "@/components/dashboard/PnLWidget"
import { CandlestickChart } from "@/components/charts/CandlestickChart"

interface Holding {
  id: string
  symbol: string
  qty: number
  avgPrice: number
  currentPrice: number
  pnl: number
  value: number
}

export default function TraderDashboard() {
  const [holdings, setHoldings] = useState<Holding[]>([])

  useEffect(() => {
    const savedHoldings = JSON.parse(localStorage.getItem("trader_holdings") || "[]")
    // If empty, maybe seed with some dummy data for demo purposes if user hasn't bought anything yet
    if (savedHoldings.length === 0) {
      const dummyData = [
        { id: '1', symbol: 'TSLA', qty: 50, avgPrice: 220.00, currentPrice: 238.10, pnl: 905.00, value: 11905.00 },
        { id: '2', symbol: 'NVDA', qty: 25, avgPrice: 450.00, currentPrice: 480.20, pnl: 755.00, value: 12005.00 }
      ]
      setHoldings(dummyData)
      localStorage.setItem("trader_holdings", JSON.stringify(dummyData))
    } else {
      setHoldings(savedHoldings)
    }
  }, [])

  const handleSell = (id: string) => {
    const updatedHoldings = holdings.filter(h => h.id !== id)
    setHoldings(updatedHoldings)
    localStorage.setItem("trader_holdings", JSON.stringify(updatedHoldings))
    alert("Stock sold successfully!")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Trader Dashboard</h1>
        <div className="flex items-center gap-4">
          <PnLWidget />
          <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2">
            <p className="text-xs text-slate-400">Account Balance</p>
            <p className="font-mono font-bold text-white">$52,890.00</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-6">
          <CandlestickChart symbol="TSLA" />
          
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-4 font-bold text-slate-200">Current Holdings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3">Symbol</th>
                    <th className="pb-3">Qty</th>
                    <th className="pb-3">Avg Price</th>
                    <th className="pb-3">Current</th>
                    <th className="pb-3">P&L</th>
                    <th className="pb-3">Value</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {holdings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-4 text-center text-slate-500">No holdings found. Go to Market to buy stocks.</td>
                    </tr>
                  ) : (
                    holdings.map((holding) => (
                      <tr key={holding.id} className="border-b border-slate-800/50">
                        <td className="py-3 font-medium text-white">{holding.symbol}</td>
                        <td className="py-3">{holding.qty}</td>
                        <td className="py-3">${holding.avgPrice.toFixed(2)}</td>
                        <td className="py-3">${holding.currentPrice.toFixed(2)}</td>
                        <td className={`py-3 ${holding.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {holding.pnl >= 0 ? '+' : ''}${holding.pnl.toFixed(2)}
                        </td>
                        <td className="py-3">${holding.value.toFixed(2)}</td>
                        <td className="py-3">
                          <button 
                            onClick={() => handleSell(holding.id)}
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
            <h3 className="mb-4 font-bold text-slate-200">Performance Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Win Rate</span>
                <span className="font-bold text-green-500">68.5%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Profit Factor</span>
                <span className="font-bold text-white">2.1</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Monthly Return</span>
                <span className="font-bold text-green-500">+12.4%</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-4 font-bold text-slate-200">Recent Activity</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Sold TSLA</span>
                <span className="text-white">10 mins ago</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bought NVDA</span>
                <span className="text-white">2 hours ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
