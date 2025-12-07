"use client"

import { useState } from "react"
import { RoleProtected } from "@/components/role-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { usePOSStore } from "@/lib/pos-store"
import { Plus, Minus, Trash2, CreditCard, Banknote, Smartphone } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const menuItems = [
  // Food
  { id: "f1", name: "Carpaccio de Res", price: 18, category: "food" as const },
  { id: "f2", name: "Risotto de Hongos", price: 22, category: "food" as const },
  { id: "f3", name: "Salmón a la Parrilla", price: 26, category: "food" as const },
  { id: "f4", name: "Filete Mignon", price: 32, category: "food" as const },
  { id: "f5", name: "Pasta Carbonara", price: 19, category: "food" as const },
  { id: "f6", name: "Paella Valenciana", price: 28, category: "food" as const },

  // Cocktails
  { id: "c1", name: "Mojito Clásico", price: 12, category: "cocktail" as const },
  { id: "c2", name: "Margarita Premium", price: 14, category: "cocktail" as const },
  { id: "c3", name: "Old Fashioned", price: 15, category: "cocktail" as const },
  { id: "c4", name: "Negroni", price: 13, category: "cocktail" as const },
  { id: "c5", name: "Espresso Martini", price: 14, category: "cocktail" as const },

  // Drinks
  { id: "d1", name: "Vino Tinto Copa", price: 8, category: "drink" as const },
  { id: "d2", name: "Cerveza Artesanal", price: 6, category: "drink" as const },
  { id: "d3", name: "Agua Mineral", price: 3, category: "drink" as const },
  { id: "d4", name: "Café Espresso", price: 4, category: "drink" as const },

  // Desserts
  { id: "ds1", name: "Tiramisú Clásico", price: 9, category: "dessert" as const },
  { id: "ds2", name: "Cheesecake de Frutos Rojos", price: 10, category: "dessert" as const },
  { id: "ds3", name: "Flan Casero", price: 8, category: "dessert" as const },
]

export default function POSPage() {
  const { currentOrder, addItem, removeItem, updateQuantity, clearOrder, completeOrder, getOrderTotal } = usePOSStore()
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [location, setLocation] = useState("La Playa")
  const [tableNumber, setTableNumber] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "transfer">("card")
  const [tipAmount, setTipAmount] = useState(0)
  const [tipPercentage, setTipPercentage] = useState(0)

  const filteredItems =
    selectedCategory === "all" ? menuItems : menuItems.filter((item) => item.category === selectedCategory)

  const subtotal = getOrderTotal()
  const tax = subtotal * 0.1
  const total = subtotal + tax + tipAmount

  const handleTipPercentage = (percentage: number) => {
    setTipPercentage(percentage)
    setTipAmount(Math.round(subtotal * (percentage / 100) * 100) / 100)
  }

  const handleCompleteOrder = () => {
    if (currentOrder.length === 0) {
      toast({
        title: "Pedido vacío",
        description: "Agrega productos antes de procesar el pago",
        variant: "destructive",
      })
      return
    }

    completeOrder(location, paymentMethod, tipAmount, tableNumber || undefined)

    toast({
      title: "Pago procesado",
      description: `Orden completada - Total: €${total.toFixed(2)}`,
    })

    setShowPaymentDialog(false)
    setTableNumber("")
    setTipAmount(0)
    setTipPercentage(0)
  }

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 p-4">
          <div className="container mx-auto max-w-7xl">
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-3xl font-bold text-primary">Sistema POS</h1>
              <div className="flex items-center gap-3">
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="La Playa">La Playa</SelectItem>
                    <SelectItem value="Sport Bar">Sport Bar</SelectItem>
                    <SelectItem value="Salón de Eventos">Salón de Eventos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Products Section */}
              <div className="lg:col-span-2">
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                  <Button
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("all")}
                    className={selectedCategory === "all" ? "bg-primary" : ""}
                  >
                    Todos
                  </Button>
                  <Button
                    variant={selectedCategory === "food" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("food")}
                    className={selectedCategory === "food" ? "bg-primary" : ""}
                  >
                    Comida
                  </Button>
                  <Button
                    variant={selectedCategory === "cocktail" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("cocktail")}
                    className={selectedCategory === "cocktail" ? "bg-primary" : ""}
                  >
                    Cócteles
                  </Button>
                  <Button
                    variant={selectedCategory === "drink" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("drink")}
                    className={selectedCategory === "drink" ? "bg-primary" : ""}
                  >
                    Bebidas
                  </Button>
                  <Button
                    variant={selectedCategory === "dessert" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("dessert")}
                    className={selectedCategory === "dessert" ? "bg-primary" : ""}
                  >
                    Postres
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {filteredItems.map((item) => (
                    <Card
                      key={item.id}
                      className="p-4 cursor-pointer hover:border-cta transition-colors"
                      onClick={() => addItem(item)}
                    >
                      <h3 className="font-semibold text-primary mb-2 text-sm">{item.name}</h3>
                      <p className="text-cta font-bold">€{item.price.toFixed(2)}</p>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Order Section */}
              <div>
                <Card className="p-6 sticky top-4">
                  <h2 className="text-xl font-semibold mb-4 text-primary">Pedido Actual</h2>

                  <div className="mb-4">
                    <Label htmlFor="table">Número de Mesa (Opcional)</Label>
                    <Input
                      id="table"
                      placeholder="Ej: Mesa 5"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="border-primary/20"
                    />
                  </div>

                  <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
                    {currentOrder.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">No hay productos en el pedido</p>
                    ) : (
                      currentOrder.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 p-3 bg-muted/50 rounded-lg"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-primary truncate">{item.name}</p>
                            <p className="text-xs text-muted-foreground">€{item.price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-accent hover:text-accent"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2 pt-4 border-t">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium text-primary">€{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">IVA (10%):</span>
                      <span className="font-medium text-primary">€{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t">
                      <span className="text-primary">Total:</span>
                      <span className="text-primary">€{(subtotal + tax).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <Button
                      className="w-full bg-cta hover:bg-cta/90 text-cta-foreground"
                      size="lg"
                      onClick={() => setShowPaymentDialog(true)}
                      disabled={currentOrder.length === 0}
                    >
                      Procesar Pago
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={clearOrder}
                      disabled={currentOrder.length === 0}
                    >
                      Limpiar Pedido
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </main>

        {/* Payment Dialog */}
        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-primary">Procesar Pago</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div>
                <Label className="text-primary mb-3 block">Método de Pago</Label>
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    variant={paymentMethod === "card" ? "default" : "outline"}
                    className={paymentMethod === "card" ? "bg-primary" : ""}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Tarjeta
                  </Button>
                  <Button
                    variant={paymentMethod === "cash" ? "default" : "outline"}
                    className={paymentMethod === "cash" ? "bg-primary" : ""}
                    onClick={() => setPaymentMethod("cash")}
                  >
                    <Banknote className="h-4 w-4 mr-2" />
                    Efectivo
                  </Button>
                  <Button
                    variant={paymentMethod === "transfer" ? "default" : "outline"}
                    className={paymentMethod === "transfer" ? "bg-primary" : ""}
                    onClick={() => setPaymentMethod("transfer")}
                  >
                    <Smartphone className="h-4 w-4 mr-2" />
                    Transfer
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-primary mb-3 block">Propina</Label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[0, 5, 10, 15].map((percentage) => (
                    <Button
                      key={percentage}
                      size="sm"
                      variant={tipPercentage === percentage ? "default" : "outline"}
                      className={tipPercentage === percentage ? "bg-cta" : ""}
                      onClick={() => handleTipPercentage(percentage)}
                    >
                      {percentage}%
                    </Button>
                  ))}
                </div>
                <Input
                  type="number"
                  placeholder="Monto personalizado"
                  value={tipAmount || ""}
                  onChange={(e) => {
                    setTipAmount(Number.parseFloat(e.target.value) || 0)
                    setTipPercentage(0)
                  }}
                  className="border-primary/20"
                />
              </div>

              <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA (10%):</span>
                  <span>€{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Propina:</span>
                  <span>€{tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total a Pagar:</span>
                  <span className="text-cta">€{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
                Cancelar
              </Button>
              <Button className="bg-cta hover:bg-cta/90 text-cta-foreground" onClick={handleCompleteOrder}>
                Confirmar Pago
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleProtected>
  )
}
