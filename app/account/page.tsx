"use client"

import { useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useUserStore } from "@/lib/user-store"
import { useRouter } from "next/navigation"
import { Gift, ShoppingBag, Award } from "lucide-react"

export default function AccountPage() {
  const router = useRouter()
  const { user, isAuthenticated, redeemPoints, logout } = useUserStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!user) return null

  const pointsValue = (user.points * 0.1).toFixed(2)

  const handleRedeem = (points: number) => {
    if (redeemPoints(points)) {
      alert(`Has canjeado ${points} puntos por un descuento de ${(points * 0.1).toFixed(2)}€`)
    } else {
      alert("No tienes suficientes puntos")
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-primary">Mi Cuenta</h1>
            <Button variant="outline" onClick={logout}>
              Cerrar Sesión
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <Card className="p-6 lg:col-span-1">
              <h2 className="text-xl font-semibold mb-4 text-primary">Perfil</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Nombre</p>
                  <p className="font-medium text-foreground">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Teléfono</p>
                  <p className="font-medium text-foreground">{user.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Miembro desde</p>
                  <p className="font-medium text-foreground">{new Date(user.createdAt).toLocaleDateString("es-ES")}</p>
                </div>
              </div>
            </Card>

            {/* Points & Rewards */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 bg-gradient-to-br from-cta/10 to-accent/10 border-cta/30">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-primary mb-1">Puntos de Fidelidad</h2>
                    <p className="text-sm text-muted-foreground">Gana 1 punto por cada euro gastado</p>
                  </div>
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-cta text-cta-foreground">
                    <Award className="h-8 w-8" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-background/80 p-4 rounded-lg">
                    <p className="text-3xl font-bold text-cta">{user.points}</p>
                    <p className="text-sm text-muted-foreground">Puntos disponibles</p>
                  </div>
                  <div className="bg-background/80 p-4 rounded-lg">
                    <p className="text-3xl font-bold text-primary">{pointsValue}€</p>
                    <p className="text-sm text-muted-foreground">Valor en descuentos</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground mb-3">Canjear puntos por descuentos:</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRedeem(50)}
                      disabled={user.points < 50}
                      className="bg-background"
                    >
                      <Gift className="h-4 w-4 mr-1" />
                      50pts = 5€
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRedeem(100)}
                      disabled={user.points < 100}
                      className="bg-background"
                    >
                      <Gift className="h-4 w-4 mr-1" />
                      100pts = 10€
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRedeem(200)}
                      disabled={user.points < 200}
                      className="bg-background"
                    >
                      <Gift className="h-4 w-4 mr-1" />
                      200pts = 20€
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" />
                  Historial de Pedidos
                </h2>

                {user.orderHistory.length > 0 ? (
                  <div className="space-y-4">
                    {user.orderHistory.map((order) => (
                      <div key={order.id} className="border border-border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-medium text-foreground">Pedido #{order.id}</p>
                            <p className="text-sm text-muted-foreground">
                              {order.date} - {order.location}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">{order.total.toFixed(2)}€</p>
                            <p className="text-sm text-cta">+{order.pointsEarned} puntos</p>
                          </div>
                        </div>
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <p key={idx} className="text-sm text-muted-foreground">
                              {item.quantity}x {item.name}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No tienes pedidos aún</p>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
