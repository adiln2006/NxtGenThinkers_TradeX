"use client"

import { useState, useEffect } from "react"
import { io } from "socket.io-client"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { ArrowUp, ArrowDown, Activity } from "lucide-react"

export default function TradingPanel() {
  const [symbol, setSymbol] = useState("AAPL")
  const [price, setPrice] = useState(150.00)
  const [data, setData] = useState<{ time: string, price: number }[]>([])
  const [qty, setQty] = useState(1)
  const [lastTrade, setLastTrade] = useState<any>(null)

  useEffect(() => {
    // Mock data generation for chart
    const interval = setInterval(() => {
      const newPrice = price + (Math.random() - 0.5) * 2
      setPrice(newPrice)
      setData(prev => [...prev.slice(-20), { time: new Date().toLocaleTimeString(), price: newPrice }])
    }, 1000)

    return () => clearInterval(interval)
  }, [price])

  useEffect(() => {
    const socket = io("http://localhost:3000")

    socket.on("connect", () => {
      console.log("Connected to WebSocket")
    })

    socket.on("newTrade", (trade) => {
      console.log("New trade received:", trade)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const handleTrade = async (side: "buy" | "sell") => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:3000/trades/place", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ symbol, qty, side })
      })
      
      if (res.ok) {
        const order = await res.json()
        setLastTrade({ side, price: order.filled_avg_price || price, qty })
        alert(`Order Placed: ${side.toUpperCase()} ${qty} ${symbol}`)
      } else {
        alert("Failed to place order")
      }
    } catch (error) {
      console.error(error)
      alert("Error placing order")
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Chart Section */}
      <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">{symbol}</h3>
            <p className="text-2xl font-mono text-blue-400">${price.toFixed(2)}</p>
          </div>
          <div className="flex gap-2">
            {["1m", "5m", "15m", "1h"].map((tf) => (
              <button key={tf} className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-slate-400 hover:bg-slate-700 hover:text-white">
                {tf}
              </button>
            ))}
          </div>
        </div>
        
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#475569' }} />
              <YAxis domain={['auto', 'auto']} stroke="#475569" tick={{ fill: '#475569' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Order Panel */}
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="mb-4 text-lg font-bold text-white">Place Order</h3>
          
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-400">Quantity</label>
              <input 
                type="number" 
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => handleTrade("buy")}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700"
              >
                <ArrowUp className="h-5 w-5" /> BUY
              </button>
              <button 
                onClick={() => handleTrade("sell")}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700"
              >
                <ArrowDown className="h-5 w-5" /> SELL
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-400" />
            <h3 className="text-lg font-bold text-white">Recent Activity</h3>
          </div>
          
          {lastTrade ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <div className="flex items-center justify-between">
                <span className={`font-bold ${lastTrade.side === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                  {lastTrade.side.toUpperCase()}
                </span>
                <span className="text-slate-400">{new Date().toLocaleTimeString()}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm">
                <span className="text-slate-300">{lastTrade.qty} {symbol}</span>
                <span className="text-slate-300">@ ${lastTrade.price}</span>
              </div>
            </div>
          ) : (
            <p className="text-center text-sm text-slate-500">No recent trades</p>
          )}
        </div>
      </div>
    </div>
  )
}
