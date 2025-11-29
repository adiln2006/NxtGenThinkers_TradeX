"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Clock, CheckCircle, XCircle } from "lucide-react"

interface Trade {
  id: string
  symbol: string
  side: string
  type: string
  quantity: string
  price?: string
  status: string
  createdAt: string
  strategy?: string
  replications?: number
  agentDecision?: string
  proTrader?: string
}

export default function PortfolioPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [role, setRole] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTradeHistory()
  }, [])

  const fetchTradeHistory = async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:3000/trades/history", {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setRole(data.role)
      setTrades(data.trades)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'FILLED':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'FAILED':
      case 'REJECTED':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-slate-500" />
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="text-slate-400">Loading portfolio...</div>
    </div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Portfolio</h1>
        <div className="px-3 py-1 rounded-full bg-indigo-900/50 text-indigo-300 text-sm font-medium">
          {role} Account
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-sm font-medium text-slate-400">Total Trades</h3>
          <div className="mt-2 text-3xl font-bold">{trades.length}</div>
        </div>
        
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-sm font-medium text-slate-400">Filled Orders</h3>
          <div className="mt-2 text-3xl font-bold text-green-500">
            {trades.filter(t => t.status === 'FILLED').length}
          </div>
        </div>

        {role === 'PRO' && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-medium text-slate-400">Total Replications</h3>
            <div className="mt-2 text-3xl font-bold text-blue-500">
              {trades.reduce((sum, t) => sum + (t.replications || 0), 0)}
            </div>
          </div>
        )}
      </div>

      {/* Trade History */}
      <div className="rounded-xl border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 p-6">
          <h2 className="text-xl font-semibold">Trade History</h2>
          <p className="text-sm text-slate-400 mt-1">
            {role === 'PRO' ? 'Your trading signals' : 'Replicated trades from pros you follow'}
          </p>
        </div>

        <div className="p-6">
          {trades.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              No trades yet. {role === 'PRO' ? 'Place your first trade!' : 'Follow a pro to start copying trades.'}
            </div>
          ) : (
            <div className="space-y-4">
              {trades.map((trade) => (
                <div 
                  key={trade.id} 
                  className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Status Icon */}
                      <div className="mt-1">
                        {getStatusIcon(trade.status)}
                      </div>

                      {/* Trade Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-lg">{trade.symbol}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            trade.side === 'BUY' 
                              ? 'bg-green-900/50 text-green-400' 
                              : 'bg-red-900/50 text-red-400'
                          }`}>
                            {trade.side}
                          </span>
                          <span className="text-xs text-slate-500">{trade.type}</span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-slate-400">
                          <span>Qty: {trade.quantity}</span>
                          {trade.price && <span>Price: ${trade.price}</span>}
                          <span className="text-xs">
                            {new Date(trade.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {trade.strategy && (
                          <div className="mt-2 text-xs text-slate-500">
                            Strategy: {trade.strategy}
                          </div>
                        )}

                        {role === 'FOLLOWER' && trade.proTrader && (
                          <div className="mt-1 text-xs text-indigo-400">
                            Copied from: {trade.proTrader}
                          </div>
                        )}
                      </div>

                      {/* Status & Additional Info */}
                      <div className="text-right">
                        <div className={`text-sm font-medium ${
                          trade.status === 'FILLED' ? 'text-green-500' :
                          trade.status === 'PENDING' ? 'text-yellow-500' :
                          'text-red-500'
                        }`}>
                          {trade.status}
                        </div>

                        {role === 'PRO' && trade.replications !== undefined && (
                          <div className="mt-1 text-xs text-slate-500">
                            {trade.replications} {trade.replications === 1 ? 'copy' : 'copies'}
                          </div>
                        )}

                        {role === 'FOLLOWER' && trade.agentDecision && (
                          <div className={`mt-1 text-xs ${
                            trade.agentDecision === 'APPROVED' ? 'text-green-500' : 'text-red-500'
                          }`}>
                            AI: {trade.agentDecision}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
