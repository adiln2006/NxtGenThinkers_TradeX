"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const router = useRouter()

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (!userStr) {
      router.push("/auth/login")
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (user.role === 'PRO') {
        router.push("/dashboard/trader")
      } else {
        router.push("/dashboard/follower")
      }
    } catch (e) {
      router.push("/auth/login")
    }
  }, [router])

  return (
    <div className="flex h-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
    </div>
  )
}
