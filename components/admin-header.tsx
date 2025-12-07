"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, Home, Shield, User, Crown, Package } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/auth-store"

export function AdminHeader() {
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión correctamente",
    })
    router.push("/admin/login")
  }

  const getRoleIcon = () => {
    switch (user?.role) {
      case "admin":
        return <Shield className="h-4 w-4" />
      case "manager":
        return <Crown className="h-4 w-4" />
      case "employee":
        return <User className="h-4 w-4" />
      default:
        return null
    }
  }

  const getRoleLabel = () => {
    switch (user?.role) {
      case "admin":
        return "Administrador"
      case "manager":
        return "Gerente"
      case "employee":
        return "Empleado"
      default:
        return ""
    }
  }

  return (
    <header className="bg-primary text-primary-foreground shadow-md border-b border-primary-foreground/10">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/admin/dashboard" className="text-2xl font-bold tracking-tight">
            GAMMA Admin
          </Link>

          <nav className="hidden md:flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-sm font-medium hover:text-cta transition-colors">
              Dashboard
            </Link>

            {(user?.role === "admin" || user?.role === "manager") && (
              <Link href="/admin/mesas" className="text-sm font-medium hover:text-cta transition-colors">
                Mesas
              </Link>
            )}

            {(user?.role === "admin" || user?.role === "manager") && (
              <Link href="/admin/productos" className="text-sm font-medium hover:text-cta transition-colors">
                Productos
              </Link>
            )}

            {user?.role === "employee" && (
              <Link href="/admin/cocina" className="text-sm font-medium hover:text-cta transition-colors">
                Cocina
              </Link>
            )}

            {(user?.role === "admin" || user?.role === "employee") && (
              <Link href="/admin/caja" className="text-sm font-medium hover:text-cta transition-colors">
                Caja
              </Link>
            )}

            {user?.role === "admin" && (
              <Link href="/admin/pos" className="text-sm font-medium hover:text-cta transition-colors">
                POS
              </Link>
            )}

            {user?.role === "manager" && (
              <Link href="/admin/analytics" className="text-sm font-medium hover:text-cta transition-colors">
                Análisis
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary-foreground/10 rounded-lg">
            {getRoleIcon()}
            <span className="text-sm font-medium">{user?.username}</span>
            <span className="text-xs text-primary-foreground/70">({getRoleLabel()})</span>
          </div>

          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground"
            >
              <Home className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Sitio Web</span>
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground"
          >
            <LogOut className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Salir</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
