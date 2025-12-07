"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  UtensilsCrossed,
  Truck,
  QrCode,
  ArrowRight,
  Clock,
  CreditCard,
  Users,
  Plus,
  Receipt,
  MapPin,
  ShoppingBag,
  Check
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"

export default function OrdenarPage() {
  const router = useRouter()
  const [showCodeInput, setShowCodeInput] = useState(false)
  const [tableCode, setTableCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleTableCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tableCode.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/table-sessions?code=${tableCode.toUpperCase()}`)

      if (response.ok) {
        const session = await response.json()
        localStorage.setItem("tableSessionCode", session.sessionCode)
        router.push(`/mesa/${session.sessionCode}`)
      } else {
        const error = await response.json()
        toast({
          title: "Código no válido",
          description: error.error || "No se encontró una mesa con ese código",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo verificar el código. Inténtalo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8 md:py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-3 text-primary">
              ¿Cómo deseas ordenar hoy?
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Selecciona la opción que mejor se adapte a tu situación
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Opción: Consumir en local */}
            <Card
              className={`overflow-hidden transition-all ${showCodeInput ? 'ring-2 ring-cta' : 'hover:shadow-xl cursor-pointer'}`}
              onClick={() => !showCodeInput && setShowCodeInput(true)}
            >
              {/* Header de la tarjeta */}
              <div className="bg-gradient-to-r from-cta to-cta/80 p-6 text-cta-foreground">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-full">
                    <UtensilsCrossed className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Estoy en el Local</h2>
                    <p className="text-cta-foreground/80">Consumo en mesa</p>
                  </div>
                </div>
              </div>

              {/* Contenido */}
              <div className="p-6">
                <p className="text-muted-foreground mb-6">
                  Perfecto para cuando estás disfrutando en nuestro restaurante.
                  Ordena desde tu celular y paga cuando termines.
                </p>

                {/* Beneficios */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-cta/10 rounded-full text-cta">
                      <Plus className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Pide las veces que quieras</p>
                      <p className="text-xs text-muted-foreground">Agrega más platos a tu cuenta cuando desees</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-cta/10 rounded-full text-cta">
                      <Receipt className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Una sola cuenta</p>
                      <p className="text-xs text-muted-foreground">Todo se acumula y pagas al final</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-cta/10 rounded-full text-cta">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Comparte con tu grupo</p>
                      <p className="text-xs text-muted-foreground">Todos en la mesa pueden usar el mismo código</p>
                    </div>
                  </div>
                </div>

                {/* Input de código o botón */}
                {showCodeInput ? (
                  <div className="border-t pt-6">
                    <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                      <QrCode className="h-4 w-4" />
                      <span>Ingresa el código de tu mesa (está en el cartel de la mesa)</span>
                    </div>
                    <form onSubmit={handleTableCodeSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="tableCode" className="sr-only">Código de mesa</Label>
                        <Input
                          id="tableCode"
                          placeholder="Ej: TGFEBJ"
                          value={tableCode}
                          onChange={(e) => setTableCode(e.target.value.toUpperCase())}
                          className="text-center text-2xl font-mono tracking-widest uppercase h-14"
                          maxLength={6}
                          autoFocus
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowCodeInput(false)
                            setTableCode("")
                          }}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 bg-cta hover:bg-cta/90 text-cta-foreground"
                          disabled={tableCode.length < 6 || isLoading}
                        >
                          {isLoading ? "Verificando..." : "Acceder a mi Mesa"}
                        </Button>
                      </div>
                    </form>
                    <p className="text-xs text-center text-muted-foreground mt-4">
                      ¿No tienes código? Pídele a un mesero que abra tu cuenta
                    </p>
                  </div>
                ) : (
                  <Button
                    className="w-full bg-cta hover:bg-cta/90 text-cta-foreground gap-2"
                    size="lg"
                  >
                    <QrCode className="h-5 w-5" />
                    Ingresar Código de Mesa
                  </Button>
                )}
              </div>
            </Card>

            {/* Opción: Delivery / Para llevar */}
            <Card className="overflow-hidden hover:shadow-xl transition-all">
              {/* Header de la tarjeta */}
              <div className="bg-gradient-to-r from-primary to-primary/80 p-6 text-primary-foreground">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-full">
                    <Truck className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Delivery o Para Llevar</h2>
                    <p className="text-primary-foreground/80">Pedido a domicilio</p>
                  </div>
                </div>
              </div>

              {/* Contenido */}
              <div className="p-6">
                <p className="text-muted-foreground mb-6">
                  Disfruta de nuestros platos en la comodidad de tu hogar.
                  Arma tu pedido y te lo llevamos.
                </p>

                {/* Beneficios */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-primary/10 rounded-full text-primary">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Arma tu pedido completo</p>
                      <p className="text-xs text-muted-foreground">Agrega todo al carrito antes de pagar</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-primary/10 rounded-full text-primary">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Entrega a domicilio</p>
                      <p className="text-xs text-muted-foreground">Te llevamos tu pedido donde estés</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-primary/10 rounded-full text-primary">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Pago inmediato</p>
                      <p className="text-xs text-muted-foreground">Paga al confirmar tu pedido</p>
                    </div>
                  </div>
                </div>

                <Link href="/menu" className="block">
                  <Button
                    className="w-full gap-2"
                    size="lg"
                    variant="default"
                  >
                    Ver Menú y Ordenar
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  Explora el menú y agrega productos a tu carrito
                </p>
              </div>
            </Card>
          </div>

          {/* Comparación rápida */}
          <div className="mt-12 bg-muted/30 rounded-xl p-6">
            <h3 className="font-semibold text-center mb-6 text-primary">Comparación Rápida</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="font-medium text-muted-foreground"></div>
              <div className="text-center font-semibold text-cta">En el Local</div>
              <div className="text-center font-semibold text-primary">Delivery</div>

              <div className="text-muted-foreground">Cuándo pagas</div>
              <div className="text-center">Al terminar</div>
              <div className="text-center">Al ordenar</div>

              <div className="text-muted-foreground">Pedidos múltiples</div>
              <div className="text-center text-cta"><Check className="h-4 w-4 mx-auto" /></div>
              <div className="text-center text-muted-foreground">—</div>

              <div className="text-muted-foreground">Cuenta compartida</div>
              <div className="text-center text-cta"><Check className="h-4 w-4 mx-auto" /></div>
              <div className="text-center text-muted-foreground">—</div>

              <div className="text-muted-foreground">Entrega a domicilio</div>
              <div className="text-center text-muted-foreground">—</div>
              <div className="text-center text-primary"><Check className="h-4 w-4 mx-auto" /></div>
            </div>
          </div>

          {/* Ayuda */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              ¿Tienes dudas?{" "}
              <Link href="/menu" className="text-cta hover:underline font-medium">
                Explora nuestro menú
              </Link>
              {" "}o pregúntale a un mesero
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
