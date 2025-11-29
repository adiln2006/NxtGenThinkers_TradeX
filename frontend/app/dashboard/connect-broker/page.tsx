"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function ConnectBrokerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState("")

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // TODO: Get token from auth context/storage
      const token = localStorage.getItem("token") 
      
      const res = await fetch("http://localhost:3000/brokers/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          brokerName: "mock-broker",
          apiKey: apiKey
        })
      })

      if (!res.ok) throw new Error("Failed to connect")

      alert("Broker connected successfully!")
      router.push("/dashboard/terminal")
    } catch (error) {
      console.error(error)
      alert("Failed to connect broker")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Connect Broker</h1>
        <p className="mt-2 text-slate-400">
          Connect your brokerage account to start copying trades. 
          For the MVP, we use a Mock Broker simulation.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <form onSubmit={handleConnect} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Broker</label>
            <select className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none">
              <option value="mock-broker">Mock Broker (Simulation)</option>
              <option value="alpaca" disabled>Alpaca (Coming Soon)</option>
              <option value="binance" disabled>Binance (Coming Soon)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">API Key (Mock)</label>
            <input 
              type="text" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter any string for mock key"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              required
            />
            <p className="text-xs text-slate-500">
              Since this is a mock broker, you can enter any random string as your API key.
            </p>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Connecting..." : "Connect Broker Account"}
          </button>
        </form>
      </div>
    </div>
  )
}
