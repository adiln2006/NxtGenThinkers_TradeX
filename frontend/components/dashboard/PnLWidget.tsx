"use client"

import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function PnLWidget() {
  const [pnl, setPnl] = useState(1250.50)
  const [isPositive, setIsPositive] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate by random amount between -5 and +5
      const change = (Math.random() - 0.5) * 10
      setPnl(prev => {
        const newValue = prev + change
        setIsPositive(newValue >= 0)
        return newValue
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2">
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isPositive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
        {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
      </div>
      <div>
        <p className="text-xs text-slate-400">Total P&L</p>
        <p className={`font-mono font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {pnl > 0 ? '+' : ''}{pnl.toFixed(2)} USD
        </p>
      </div>
    </div>
  )
}
