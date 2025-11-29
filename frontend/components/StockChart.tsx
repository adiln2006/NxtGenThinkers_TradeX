"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface StockChartProps {
  symbol: string
  data?: any[]
}

// Mock data generator for demo
const generateMockData = (symbol: string) => {
  const basePrice = {
    'TSLA': 250,
    'AAPL': 180,
    'GOOGL': 140,
    'AMZN': 150,
    'BTC': 45000,
  }[symbol] || 100

  const data = []
  let price = basePrice
  for (let i = 0; i < 30; i++) {
    const change = (Math.random() - 0.5) * 10
    price = Math.max(price + change, basePrice * 0.8)
    data.push({
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
      price: Math.round(price * 100) / 100
    })
  }
  return data
}

export default function StockChart({ symbol, data }: StockChartProps) {
  const chartData = data || generateMockData(symbol)
  const currentPrice = chartData[chartData.length - 1]?.price || 0
  const prevPrice = chartData[chartData.length - 2]?.price || 0
  const priceChange = currentPrice - prevPrice
  const priceChangePercent = ((priceChange / prevPrice) * 100).toFixed(2)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold font-mono">{symbol}</h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-3xl font-bold">
              ${currentPrice.toLocaleString()}
            </span>
            <span className={`text-sm font-medium ${priceChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent}%)
            </span>
          </div>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="date" 
              stroke="#64748b" 
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#64748b" 
              style={{ fontSize: '12px' }}
              domain={['dataMin - 10', 'dataMax + 10']}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
