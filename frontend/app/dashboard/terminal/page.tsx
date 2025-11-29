"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Account {
  id: string
  brokerName: string
  isPaperTrading: boolean
}

export default function TerminalPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [selectedAccount, setSelectedAccount] = useState("")
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)

  // Order Form State
  const [symbol, setSymbol] = useState("AAPL")
  const [side, setSide] = useState("BUY")
  const [type, setType] = useState("MARKET")
  const [quantity, setQuantity] = useState(1)
  const [price, setPrice] = useState("")

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem("token")
      console.log("Fetching accounts with token:", token ? "Present" : "Missing")
      
      const res = await fetch("http://localhost:3000/brokers/accounts", {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      if (!res.ok) {
        console.error("Fetch failed:", res.status, res.statusText)
        throw new Error("Failed to fetch accounts")
      }
      
      const data = await res.json()
      console.log("Accounts fetched:", data)
      setAccounts(data)
      if (data.length > 0) setSelectedAccount(data[0].id)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAccount) return alert("Please select an account")
    
    setPlacingOrder(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:3000/brokers/order/${selectedAccount}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          symbol,
          side,
          type,
          quantity: Number(quantity),
          price: type === "LIMIT" ? Number(price) : undefined
        })
      })

      if (!res.ok) throw new Error("Order failed")
      const data = await res.json()
      alert(`Order Placed! ID: ${data.id}`)
    } catch (error) {
      console.error(error)
      alert("Failed to place order")
    } finally {
      setPlacingOrder(false)
    }
  }

  if (loading) return <div>Loading accounts...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Pro Terminal</h1>
        <button 
          onClick={fetchAccounts}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700"
        >
          Refresh Accounts
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="rounded-xl border border-yellow-800 bg-yellow-950/30 p-6">
          <p className="text-yellow-200">
            No broker accounts connected. Please connect a broker to start trading.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Order Entry */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-xl font-semibold">Place Order</h2>
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              
              {/* Account Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Account</label>
                <select 
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.brokerName} ({acc.isPaperTrading ? "Paper" : "Live"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Symbol</label>
                  <input 
                    type="text" 
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Side</label>
                  <div className="flex rounded-lg bg-slate-950 p-1">
                    <button
                      type="button"
                      onClick={() => setSide("BUY")}
                      className={`flex-1 rounded py-1 text-sm font-medium ${side === "BUY" ? "bg-green-600 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                      Buy
                    </button>
                    <button
                      type="button"
                      onClick={() => setSide("SELL")}
                      className={`flex-1 rounded py-1 text-sm font-medium ${side === "SELL" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                      Sell
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Type</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value="MARKET">Market</option>
                    <option value="LIMIT">Limit</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Quantity</label>
                  <input 
                    type="number" 
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {type === "LIMIT" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Limit Price</label>
                  <input 
                    type="number" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              )}

              <button 
                type="submit" 
                disabled={placingOrder}
                className={`w-full rounded-lg py-3 font-bold text-white ${side === "BUY" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
              >
                {placingOrder ? "Placing Order..." : `${side} ${symbol}`}
              </button>
            </form>
          </div>

          {/* Recent Orders / Positions (Placeholder) */}
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-4 text-xl font-semibold">Positions</h2>
              <p className="text-slate-500">Positions will appear here...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
