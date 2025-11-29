"use client"

import { useEffect, useState } from 'react'
import { ComposedChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Bar, Cell } from 'recharts'

interface Candle {
  time: string
  open: number
  high: number
  low: number
  close: number
}

interface CandlestickChartProps {
  symbol: string
}

export function CandlestickChart({ symbol }: CandlestickChartProps) {
  const [data, setData] = useState<Candle[]>([])

  useEffect(() => {
    // Fetch mock data
    fetch(`http://localhost:3001/mock-data/market/candles?symbol=${symbol}`)
      .then(res => res.json())
      .then(setData)
      .catch(console.error)
    
    // Refresh every 5 seconds to simulate live market
    const interval = setInterval(() => {
       fetch(`http://localhost:3001/mock-data/market/candles?symbol=${symbol}`)
      .then(res => res.json())
      .then(setData)
      .catch(console.error)
    }, 5000)

    return () => clearInterval(interval)
  }, [symbol])

  // Prepare data for Recharts
  // We use a composed chart with bars to simulate candles.
  // This is a simplified representation.
  const chartData = data.map(d => ({
    ...d,
    time: new Date(d.time).toLocaleTimeString(),
    // Calculate color based on open/close
    color: d.close > d.open ? '#22c55e' : '#ef4444',
    // Body of the candle
    bodyHigh: Math.max(d.open, d.close),
    bodyLow: Math.min(d.open, d.close),
    // Wick is harder to do perfectly in simple Recharts without custom shapes,
    // but we can approximate or just show the body for MVP.
    // For better visuals, we'd use a specialized library like lightweight-charts,
    // but user asked for "candlesticks" and we have recharts installed.
    // Let's try to make a custom shape or just stick to a simple representation for now.
    // Actually, let's just render the body range.
    range: [Math.min(d.open, d.close), Math.max(d.open, d.close)]
  }))

  return (
    <div className="h-[400px] w-full rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold text-slate-200">{symbol} / USD</h3>
        <div className="flex gap-2">
          <span className="text-xs text-slate-400">1m</span>
          <span className="text-xs text-slate-400">Live</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis domain={['auto', 'auto']} stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Bar dataKey="range" fill="#8884d8">
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
