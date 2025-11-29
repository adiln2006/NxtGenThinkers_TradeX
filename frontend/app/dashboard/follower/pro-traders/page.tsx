"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { TrendingUp, Shield, Zap } from "lucide-react"

interface Trader {
  id: string
  hiddenName: string
  successRate: number
  profitProbability: number
  industry: string
  rank: number
}

export default function ProTradersPage() {
  const router = useRouter()
  const [traders, setTraders] = useState<Trader[]>([])
  const [selectedTraders, setSelectedTraders] = useState<string[]>([])

  useEffect(() => {
    fetch("http://localhost:3001/mock-data/traders/top")
      .then(res => res.json())
      .then(setTraders)
      .catch(console.error)
  }, [])

  const toggleTrader = (id: string) => {
    if (selectedTraders.includes(id)) {
      setSelectedTraders(prev => prev.filter(t => t !== id))
    } else {
      if (selectedTraders.length < 5) {
        setSelectedTraders(prev => [...prev, id])
      } else {
        alert("You can select up to 5 traders.")
      }
    }
  }

  const handleAnalyze = () => {
    if (selectedTraders.length === 0) {
      alert("Please select at least one trader to analyze.")
      return
    }
    // Pass selected traders to market page via query params or local storage
    // Local storage is easier for this MVP size
    localStorage.setItem("selectedTraders", JSON.stringify(traders.filter(t => selectedTraders.includes(t.id))))
    router.push("/dashboard/follower/market")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Top Pro Traders</h1>
          <p className="text-slate-400">Select 1-5 traders to analyze their strategies with AI.</p>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={selectedTraders.length === 0}
          className="rounded-lg bg-blue-600 px-6 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Analyze & Get Suggestions ({selectedTraders.length})
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {traders.map((trader) => (
          <div 
            key={trader.id}
            onClick={() => toggleTrader(trader.id)}
            className={`cursor-pointer rounded-xl border p-6 transition-all ${
              selectedTraders.includes(trader.id) 
                ? "border-blue-500 bg-blue-500/10" 
                : "border-slate-800 bg-slate-900 hover:border-slate-700"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 font-bold text-slate-200">
                  #{trader.rank}
                </div>
                <div>
                  <h3 className="font-bold text-white">{trader.hiddenName}</h3>
                  <p className="text-xs text-slate-400">{trader.industry}</p>
                </div>
              </div>
              {selectedTraders.includes(trader.id) && (
                <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-400">
                  <TrendingUp className="h-4 w-4" /> Success Rate
                </span>
                <span className="font-mono font-bold text-green-500">{trader.successRate.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-400">
                  <Zap className="h-4 w-4" /> Profit Prob.
                </span>
                <span className="font-mono font-bold text-blue-500">{trader.profitProbability.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
