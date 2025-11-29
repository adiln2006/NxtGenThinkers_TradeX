"use client"

import { useState } from "react"
import { CandlestickChart } from "@/components/charts/CandlestickChart"

export default function TraderMarketPage() {
  const [symbol, setSymbol] = useState("AAPL")
  const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY')
  const [quantity, setQuantity] = useState(1)
  const [price, setPrice] = useState(150.00)

  const handleTrade = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (orderType === 'BUY') {
      const newTrade = {
        id: Date.now().toString(),
        symbol,
        qty: quantity,
        avgPrice: price,
        currentPrice: price * (1 + (Math.random() - 0.5) * 0.1), // Simulating slight change
        pnl: 0, // Initial P&L
        value: quantity * price
      }

      const existingHoldings = JSON.parse(localStorage.getItem("trader_holdings") || "[]")
      localStorage.setItem("trader_holdings", JSON.stringify([...existingHoldings, newTrade]))
      
      alert(`Stock bought: ${quantity} ${symbol} @ $${price}`)
    } else {
      alert("Sell functionality from Market page is not fully implemented for this demo. Please sell from Dashboard.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Market & Trading</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
             <input 
               type="text" 
               value={symbol}
               onChange={(e) => setSymbol(e.target.value.toUpperCase())}
               placeholder="Search symbol (e.g. AAPL)..." 
               className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
             />
          </div>
          <CandlestickChart symbol={symbol} />
        </div>

        {/* Order Panel */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-6 font-bold text-slate-200">Place Order</h3>
            
            <form onSubmit={handleTrade} className="space-y-6">
              <div className="flex rounded-lg bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => setOrderType('BUY')}
                  className={`flex-1 rounded-md py-2 text-sm font-bold transition-all ${
                    orderType === 'BUY' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('SELL')}
                  className={`flex-1 rounded-md py-2 text-sm font-bold transition-all ${
                    orderType === 'SELL' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SELL
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-400">Quantity</label>
                  <input 
                    type="number" 
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-400">Price (Limit)</label>
                  <input 
                    type="number" 
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-slate-950 p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Estimated Total</span>
                  <span className="font-bold text-white">${(quantity * price).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Fees (0.1%)</span>
                  <span>${(quantity * price * 0.001).toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full rounded-lg py-3 font-bold text-white hover:opacity-90 ${
                  orderType === 'BUY' ? 'bg-green-600' : 'bg-red-600'
                }`}
              >
                {orderType} {symbol}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
