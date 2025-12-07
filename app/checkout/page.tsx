"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCartStore } from "@/lib/cart-store"
import { useUserStore } from "@/lib/user-store"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotalPrice, clearCart } = useCartStore()
  const { user, isAuthenticated, addOrder } = useUserStore()
  const total = getTotalPrice()

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    ciudad: "",
    codigoPostal: "",
    dni: "",
    tipoDocumento: "DNI",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Crear pedido en la base de datos
      const orderData = {
        userId: user?.id || null,
        items: items.map((item) => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: parseFloat(item.price),
          notes: item.notes || null,
        })),
        notes: `Cliente: ${formData.nombre}, Tel: ${formData.telefono}, Dir: ${formData.direccion}, ${formData.ciudad} ${formData.codigoPostal}`,
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      })

      if (response.ok) {
        const order = await response.json()
        const pointsEarned = order.pointsEarned || Math.floor(total * 1.1)

        if (isAuthenticated && user) {
          // Actualizar el store local también
          addOrder({
            date: new Date().toISOString().split("T")[0],
            items: items.map((item) => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            })),
            total: total * 1.1,
            location: "Online",
          })

          toast({
            title: "Pedido confirmado",
            description: `Pedido #${order.orderNumber} creado. Has ganado ${pointsEarned} puntos.`,
          })
        } else {
          toast({
            title: "Pedido confirmado",
            description: `Pedido #${order.orderNumber} creado. ¡Gracias por tu compra!`,
          })
        }

        clearCart()
        router.push("/")
      } else {
        throw new Error("Error al crear el pedido")
      }
    } catch (error) {
      console.error("Error en checkout:", error)
      toast({
        title: "Error",
        description: "No se pudo procesar el pedido. Inténtalo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    router.push("/carrito")
    return null
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="flex items-center gap-3 mb-8">
            <h1 className="text-3xl font-bold text-primary">Pedido para Delivery</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Billing Form */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6 text-primary">Datos de Entrega y Facturación</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="tipoDocumento">Tipo de Documento</Label>
                      <select
                        id="tipoDocumento"
                        className="w-full mt-1 px-3 py-2 border border-input rounded-md bg-background"
                        value={formData.tipoDocumento}
                        onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value })}
                        required
                      >
                        <option value="DNI">DNI</option>
                        <option value="CIF">CIF</option>
                        <option value="NIE">NIE</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="dni">Número de Documento</Label>
                      <Input
                        id="dni"
                        placeholder="12345678X"
                        value={formData.dni}
                        onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="nombre">Nombre Completo</Label>
                    <Input
                      id="nombre"
                      placeholder="Juan García"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="juan@ejemplo.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="telefono">Teléfono</Label>
                      <Input
                        id="telefono"
                        type="tel"
                        placeholder="+34 600 000 000"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="direccion">Dirección</Label>
                    <Input
                      id="direccion"
                      placeholder="Calle Principal, 123"
                      value={formData.direccion}
                      onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ciudad">Ciudad</Label>
                      <Input
                        id="ciudad"
                        placeholder="Madrid"
                        value={formData.ciudad}
                        onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="codigoPostal">Código Postal</Label>
                      <Input
                        id="codigoPostal"
                        placeholder="28001"
                        value={formData.codigoPostal}
                        onChange={(e) => setFormData({ ...formData, codigoPostal: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-cta hover:bg-cta/90 text-cta-foreground mt-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Procesando..." : `Pagar ${(total * 1.1).toFixed(2)}€`}
                  </Button>
                </form>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6 text-primary">Resumen del Pedido</h2>

                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-foreground">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-medium text-primary">
                        {(Number.parseFloat(item.price) * item.quantity).toFixed(2)}€
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between text-lg font-bold mb-2">
                    <span className="text-primary">Subtotal:</span>
                    <span className="text-primary">{total.toFixed(2)}€</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">IVA (10%):</span>
                    <span className="text-foreground">{(total * 0.1).toFixed(2)}€</span>
                  </div>
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="flex justify-between text-xl font-bold">
                      <span className="text-primary">Total:</span>
                      <span className="text-primary">{(total * 1.1).toFixed(2)}€</span>
                    </div>
                  </div>

                  {isAuthenticated && user && (
                    <div className="mt-4 p-3 bg-cta/10 rounded-lg">
                      <p className="text-sm text-center text-foreground font-medium">
                        Ganarás {Math.floor(total * 1.1)} puntos con esta compra
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
