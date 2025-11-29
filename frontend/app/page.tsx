import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          TraderX
        </h1>
        <p className="text-xl text-slate-400 max-w-md mx-auto">
          The Agentic Copy-Trading Platform. 
          Let AI guardrails protect your capital while you copy the pros.
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link 
            href="/auth/login" 
            className="rounded-lg bg-slate-800 px-6 py-3 font-medium hover:bg-slate-700"
          >
            Login
          </Link>
          <Link 
            href="/dashboard" 
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium hover:bg-blue-700"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
