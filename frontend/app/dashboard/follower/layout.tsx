"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LayoutDashboard, LineChart, Settings, LogOut, Users, TrendingUp, Brain } from "lucide-react"

export default function FollowerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/auth/login")
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      {/* Follower Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900 p-4">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="h-8 w-8 rounded-lg bg-purple-600" />
          <span className="text-xl font-bold">TraderX</span>
        </div>
        
        <nav className="space-y-2">
          <Link href="/dashboard/follower" className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/dashboard/follower/pro-traders" className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">
            <Users className="h-5 w-5" />
            <span>Top Traders</span>
          </Link>
          <Link href="/dashboard/follower/market" className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">
            <Brain className="h-5 w-5" />
            <span>AI Market</span>
          </Link>
          <Link href="/dashboard/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  )
}
