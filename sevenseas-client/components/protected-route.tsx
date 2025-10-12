"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading) {
      // Redirect unauthenticated users
      if (!user && pathname !== "/login") {
        router.push("/login")
              }

      // Prevent logged-in users from visiting login page
      if (user && pathname === "/login") {
        router.push("/")
      }

      // Force password change before accessing any route except /profile
      if (user?.mustChangePassword && pathname !== "/profile") {
        router.push("/profile")
      }
    }
  }, [user, isLoading, router, pathname])

  // Show a spinner while checking auth
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

if (pathname === "/login" || user) {
  return <>{children}</>
}

  return null
}
