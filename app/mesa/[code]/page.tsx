"use client"

import { useState, useEffect, use } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Loader2,
  UtensilsCrossed,
  Clock,
  Receipt,
  Plus,
  ChefHat,
  CheckCircle2,
  AlertCircle,
  Coffee,
  Wine,
  Utensils,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface TableSession {
  id: string
  sessionCode: string
  customerName: string | null
  guests: number
  status: string
  subtotal: number
  tax: number
  tip: number
  total: number
  createdAt: string
  table: {
    number: string
    location: {
      name: string
    }
  }
  orders: {
    id: string
    orderNumber: number
    status: string
    createdAt: string
    items: {
      id: string
      name: string
      quantity: number
      price: number
      notes: string | null
    }[]
  }[]
}

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  categoryId: string
  category: {
    name: string
    slug: string
  }
}

interface CartItem extends Product {
  quantity: number
  notes?: string
}

export default function MesaPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [session, setSession] = useState<TableSession | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [activeTab, setActiveTab] = useState("cuenta")

  useEffect(() => {
    loadSession()
    loadProducts()
  }, [code])

  const loadSession = async () => {
    try {
      const response = await fetch(`/api/table-sessions?code=${code}`)
      if (response.ok) {
        const data = await response.json()
        setSession(data)
      } else {
        toast({
          title: "Error",
          description: "No se pudo cargar la información de la mesa",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading session:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
      ])

      if (productsRes.ok && categoriesRes.ok) {
        const productsData = await productsRes.json()
        const categoriesData = await categoriesRes.json()
        setProducts(productsData)
        setCategories(categoriesData)
      }
    } catch (error) {
      console.error("Error loading products:", error)
    }
  }

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
    toast({
      title: "Añadido",
      description: `${product.name} agregado al pedido`,
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId)
      if (existing && existing.quantity > 1) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
      }
      return prev.filter((item) => item.id !== productId)
    })
  }

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + Number(item.price) * item.quantity, 0)
  }

  const sendOrder = async () => {
    if (cart.length === 0) return

    setIsSending(true)
    try {
      const response = await fetch("/api/table-sessions/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionCode: code,
          items: cart.map((item) => ({
            productId: item.id,
            name: item.name,
            quantity: item.quantity,
            price: Number(item.price),
            notes: item.notes,
          })),
        }),
      })

      if (response.ok) {
        toast({
          title: "Pedido enviado",
          description: "Tu pedido ha sido enviado a la cocina",
        })
        setCart([])
        loadSession() // Recargar para ver el nuevo pedido
        setActiveTab("cuenta")
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "No se pudo enviar el pedido",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar el pedido",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const requestBill = async () => {
    if (!session) return

    try {
      const response = await fetch("/api/table-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          action: "request_bill",
        }),
      })

      if (response.ok) {
        toast({
          title: "Cuenta solicitada",
          description: "Un mesero se acercará para procesar tu pago",
        })
        loadSession()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo solicitar la cuenta",
        variant: "destructive",
      })
    }
  }

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">Pendiente</Badge>
      case "PREPARING":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30">Preparando</Badge>
      case "READY":
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">Listo</Badge>
      case "DELIVERED":
        return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">Entregado</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getCategoryIcon = (slug: string) => {
    if (slug.includes("cafe")) return <Coffee className="h-4 w-4" />
    if (slug.includes("alcohol") || slug.includes("coctel")) return <Wine className="h-4 w-4" />
    return <Utensils className="h-4 w-4" />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="p-8 text-center max-w-md">
            <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2 text-primary">Mesa no encontrada</h1>
            <p className="text-muted-foreground mb-6">
              El código de mesa no es válido o la cuenta ya fue cerrada
            </p>
            <Button onClick={() => window.location.href = "/ordenar"}>
              Volver a intentar
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-32">
        {/* Header de la mesa */}
        <div className="bg-primary text-primary-foreground py-6 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">{session.table.location.name}</p>
                <h1 className="text-2xl font-bold">{session.table.number}</h1>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-80">Código</p>
                <p className="text-xl font-mono font-bold">{session.sessionCode}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-4xl px-4 py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="cuenta" className="gap-2">
                <Receipt className="h-4 w-4" />
                Mi Cuenta
              </TabsTrigger>
              <TabsTrigger value="menu" className="gap-2">
                <Plus className="h-4 w-4" />
                Pedir Más
              </TabsTrigger>
            </TabsList>

            {/* Tab: Mi Cuenta */}
            <TabsContent value="cuenta" className="space-y-6">
              {/* Estado de la cuenta */}
              {session.status === "PENDING_PAYMENT" && (
                <Card className="p-4 bg-amber-500/10 border-amber-500/30">
                  <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-amber-600" />
                    <div>
                      <p className="font-medium text-amber-700">Cuenta solicitada</p>
                      <p className="text-sm text-amber-600">Un mesero se acercará pronto</p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Pedidos realizados */}
              <div>
                <h2 className="text-lg font-semibold mb-4 text-primary flex items-center gap-2">
                  <UtensilsCrossed className="h-5 w-5" />
                  Pedidos realizados
                </h2>

                {session.orders.length === 0 ? (
                  <Card className="p-8 text-center">
                    <ChefHat className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                    <p className="text-muted-foreground">Aún no has realizado pedidos</p>
                    <Button
                      className="mt-4"
                      onClick={() => setActiveTab("menu")}
                    >
                      Ver menú
                    </Button>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {session.orders.map((order) => (
                      <Card key={order.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-primary">Pedido #{order.orderNumber}</span>
                            {getOrderStatusBadge(order.status)}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between text-sm">
                              <span>
                                {item.quantity}x {item.name}
                              </span>
                              <span className="font-medium">
                                {(Number(item.price) * item.quantity).toFixed(2)}€
                              </span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Total */}
              {session.orders.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold mb-4 text-primary">Resumen de cuenta</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{Number(session.subtotal).toFixed(2)}€</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">IVA (10%)</span>
                      <span>{Number(session.tax).toFixed(2)}€</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between text-xl font-bold">
                        <span className="text-primary">Total</span>
                        <span className="text-primary">{Number(session.total).toFixed(2)}€</span>
                      </div>
                    </div>
                  </div>

                  {session.status === "OPEN" && (
                    <Button
                      className="w-full mt-6 bg-cta hover:bg-cta/90 text-cta-foreground"
                      onClick={requestBill}
                    >
                      <Receipt className="h-4 w-4 mr-2" />
                      Pedir la cuenta
                    </Button>
                  )}
                </Card>
              )}
            </TabsContent>

            {/* Tab: Pedir Más */}
            <TabsContent value="menu" className="space-y-6">
              {categories.map((category) => {
                const categoryProducts = products.filter((p) => p.categoryId === category.id)
                if (categoryProducts.length === 0) return null

                return (
                  <div key={category.id}>
                    <h3 className="text-lg font-semibold mb-3 text-primary flex items-center gap-2">
                      {getCategoryIcon(category.slug)}
                      {category.name}
                    </h3>
                    <div className="grid gap-3">
                      {categoryProducts.map((product) => {
                        const inCart = cart.find((item) => item.id === product.id)
                        return (
                          <Card key={product.id} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-primary">{product.name}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {product.description}
                                </p>
                                <p className="text-lg font-bold text-primary mt-1">
                                  {Number(product.price).toFixed(2)}€
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {inCart ? (
                                  <div className="flex items-center gap-2">
                                    <Button
                                      size="icon"
                                      variant="outline"
                                      className="h-8 w-8"
                                      onClick={() => removeFromCart(product.id)}
                                    >
                                      -
                                    </Button>
                                    <span className="w-6 text-center font-medium">{inCart.quantity}</span>
                                    <Button
                                      size="icon"
                                      className="h-8 w-8 bg-cta hover:bg-cta/90 text-cta-foreground"
                                      onClick={() => addToCart(product)}
                                    >
                                      +
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    size="sm"
                                    className="bg-cta hover:bg-cta/90 text-cta-foreground"
                                    onClick={() => addToCart(product)}
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Añadir
                                  </Button>
                                )}
                              </div>
                            </div>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Barra flotante del carrito */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg p-4 z-50">
          <div className="container mx-auto max-w-4xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  {cart.reduce((total, item) => total + item.quantity, 0)} productos
                </p>
                <p className="text-xl font-bold text-primary">{getCartTotal().toFixed(2)}€</p>
              </div>
              <Button
                size="lg"
                className="bg-cta hover:bg-cta/90 text-cta-foreground"
                onClick={sendOrder}
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <ChefHat className="h-4 w-4 mr-2" />
                    Enviar a cocina
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
