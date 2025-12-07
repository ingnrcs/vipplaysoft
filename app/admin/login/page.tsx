"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Lock } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/auth-store"

export default function AdminLoginPage() {
  const router = useRouter()
  const login = useAuthStore((state) => state.login)
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate authentication delay
    setTimeout(() => {
      const success = login(credentials.username, credentials.password)

      if (success) {
        toast({
          title: "Acceso concedido",
          description: "Bienvenido al panel de control",
        })
        router.push("/admin/dashboard")
      } else {
        toast({
          title: "Error de autenticación",
          description: "Usuario o contraseña incorrectos",
          variant: "destructive",
        })
        setIsLoading(false)
      }
    }, 800)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-primary mb-2">Panel de Control</h1>
          <p className="text-muted-foreground">Sistema de acceso jerárquico</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="username">Usuario</Label>
            <Input
              id="username"
              type="text"
              placeholder="Ingrese su usuario"
              value={credentials.username}
              onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
              required
              disabled={isLoading}
              className="border-primary/20"
            />
          </div>

          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
              required
              disabled={isLoading}
              className="border-primary/20"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full bg-cta hover:bg-cta/90 text-cta-foreground"
            disabled={isLoading}
          >
            {isLoading ? "Accediendo..." : "Iniciar Sesión"}
          </Button>
        </form>

        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <p className="text-xs font-semibold text-primary mb-2">Usuarios de prueba:</p>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>Admin: admin / admin123</p>
            <p>Empleado: empleado / emp123</p>
            <p>Gerente: gerente / ger123</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
