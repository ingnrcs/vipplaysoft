"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore, type UserRole } from "@/lib/auth-store"

interface RoleProtectedProps {
  children: React.ReactNode
  allowedRoles: UserRole[]
}

export function RoleProtected({ children, allowedRoles }: RoleProtectedProps) {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/admin/login")
    } else if (user && !allowedRoles.includes(user.role)) {
      router.push("/unauthorized")
    }
  }, [isAuthenticated, user, allowedRoles, router])

  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return null
  }

  return <>{children}</>
}
