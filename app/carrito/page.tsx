"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useCartStore } from "@/lib/cart-store"
import { useUserStore } from "@/lib/user-store"
import { Minus, Plus, Trash2, Bell } from "lucide-react"
import Link from "next/link"

export default function CarritoPage() {
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore()
  const { user, isAuthenticated } = useUserStore()
  const total = getTotalPrice()

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-12 px-4">
          <div className="container mx-auto max-w-4xl">
            <h1 className="text-3xl font-bold mb-8 text-primary">Carrito de Compras</h1>
            <Card className="p-12 text-center">
              <p className="text-lg text-muted-foreground mb-6">Tu carrito está vacío</p>
              <Link href="/menu">
                <Button className="bg-cta hover:bg-cta/90 text-cta-foreground">Ver Menú</Button>
              </Link>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold mb-8 text-primary">Carrito de Compras</h1>

          {isAuthenticated && user && (
            <Card className="p-4 mb-6 bg-accent/20 border-accent">
              <div className="flex items-start gap-3">
                <Bell className="h-5 w-5 text-cta mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Recordatorio Automático Activado</p>
                  <p className="text-xs text-muted-foreground">
                    Si abandonas tu carrito, te enviaremos un recordatorio por WhatsApp al número {user.phone} en 30
                    minutos
                  </p>
                </div>
              </div>
            </Card>
          )}

          <div className="space-y-4 mb-8">
            {items.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex gap-4">
                  <img
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-md"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1 text-primary">{item.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-1">{item.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 bg-transparent"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 bg-transparent"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-xl font-bold text-primary">
                          {(Number.parseFloat(item.price) * item.quantity).toFixed(2)}€
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg text-muted-foreground">Subtotal:</span>
              <span className="text-xl font-semibold text-foreground">{total.toFixed(2)}€</span>
            </div>

            <div className="flex justify-between items-center mb-6 pb-6 border-b border-border">
              <span className="text-lg text-muted-foreground">IVA (10%):</span>
              <span className="text-xl font-semibold text-foreground">{(total * 0.1).toFixed(2)}€</span>
            </div>

            <div className="flex justify-between items-center mb-6">
              <span className="text-2xl font-bold text-primary">Total:</span>
              <span className="text-3xl font-bold text-primary">{(total * 1.1).toFixed(2)}€</span>
            </div>

            {isAuthenticated && user && (
              <div className="mb-6 p-3 bg-cta/10 rounded-lg">
                <p className="text-sm text-center text-foreground font-medium">
                  Ganarás {Math.floor(total * 1.1)} puntos con esta compra
                </p>
              </div>
            )}

            <Link href="/checkout">
              <Button size="lg" className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">
                Proceder al Pago
              </Button>
            </Link>

            {!isAuthenticated && (
              <div className="mt-4 text-center">
                <p className="text-sm text-muted-foreground mb-2">¿Quieres ganar puntos con esta compra?</p>
                <Link href="/register">
                  <Button variant="outline" size="sm">
                    Crear Cuenta Gratis
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
