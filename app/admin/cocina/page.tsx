"use client"

import { useState, useEffect } from "react"
import { RoleProtected } from "@/components/role-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useKDSStore, type OrderStatus } from "@/lib/kds-store"
import { Clock, ChefHat, CheckCircle2, AlertCircle, RefreshCw, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface Location {
  id: string
  name: string
}

export default function KDSPage() {
  const { orders, isLoading, fetchOrders, updateOrderStatus } = useKDSStore()
  const [locations, setLocations] = useState<Location[]>([])
  const [selectedLocationId, setSelectedLocationId] = useState<string>("")
  const [selectedLocationName, setSelectedLocationName] = useState("La Playa")
  const [currentTime, setCurrentTime] = useState(new Date())

  // Cargar locales al inicio
  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await fetch("/api/locations")
        if (response.ok) {
          const data = await response.json()
          setLocations(data)
          if (data.length > 0) {
            setSelectedLocationId(data[0].id)
            setSelectedLocationName(data[0].name)
          }
        }
      } catch (error) {
        console.error("Error loading locations:", error)
      }
    }
    loadLocations()
  }, [])

  // Cargar pedidos cuando cambia el local
  useEffect(() => {
    if (selectedLocationId) {
      fetchOrders(selectedLocationId)
    }
  }, [selectedLocationId, fetchOrders])

  // Auto-refresh cada 10 segundos
  useEffect(() => {
    if (!selectedLocationId) return
    const interval = setInterval(() => {
      fetchOrders(selectedLocationId)
    }, 10000)
    return () => clearInterval(interval)
  }, [selectedLocationId, fetchOrders])

  // Update time every second for elapsed time calculation
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLocationChange = (locationId: string) => {
    setSelectedLocationId(locationId)
    const location = locations.find(l => l.id === locationId)
    if (location) {
      setSelectedLocationName(location.name)
    }
  }

  const locationOrders = orders.filter((order) => order.status !== "delivered")

  const getElapsedTime = (createdAt: string) => {
    const created = new Date(createdAt)
    const elapsed = Math.floor((currentTime.getTime() - created.getTime()) / 1000 / 60)
    return elapsed
  }

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "new":
        return "bg-accent text-accent-foreground" // Orange for new orders
      case "preparing":
        return "bg-cta/20 text-cta border-cta" // Green for preparing
      case "ready":
        return "bg-primary text-primary-foreground" // Dark green for ready
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case "new":
        return "Nuevo"
      case "preparing":
        return "En Preparación"
      case "ready":
        return "Listo"
      case "delivered":
        return "Entregado"
    }
  }

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    switch (currentStatus) {
      case "new":
        return "preparing"
      case "preparing":
        return "ready"
      case "ready":
        return "delivered"
      default:
        return null
    }
  }

  const getActionLabel = (status: OrderStatus) => {
    switch (status) {
      case "new":
        return "Iniciar Preparación"
      case "preparing":
        return "Marcar como Listo"
      case "ready":
        return "Marcar como Entregado"
      default:
        return ""
    }
  }

  const groupedOrders = {
    new: locationOrders.filter((o) => o.status === "new"),
    preparing: locationOrders.filter((o) => o.status === "preparing"),
    ready: locationOrders.filter((o) => o.status === "ready"),
  }

  return (
    <RoleProtected allowedRoles={["admin", "employee"]}>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 p-4">
          <div className="container mx-auto max-w-7xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ChefHat className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold text-primary">Sistema de Cocina (KDS)</h1>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => fetchOrders(selectedLocationId)}
                  disabled={isLoading}
                >
                  <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
                </Button>
                <Select value={selectedLocationId} onValueChange={handleLocationChange}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Seleccionar local" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card className="p-4 bg-accent/10 border-accent/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Nuevos</p>
                    <p className="text-2xl font-bold text-accent">{groupedOrders.new.length}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-accent" />
                </div>
              </Card>
              <Card className="p-4 bg-cta/10 border-cta/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">En Preparación</p>
                    <p className="text-2xl font-bold text-cta">{groupedOrders.preparing.length}</p>
                  </div>
                  <ChefHat className="h-8 w-8 text-cta" />
                </div>
              </Card>
              <Card className="p-4 bg-primary/10 border-primary/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Listos</p>
                    <p className="text-2xl font-bold text-primary">{groupedOrders.ready.length}</p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                </div>
              </Card>
            </div>

            {/* Orders Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading ? (
                <div className="col-span-full text-center py-16">
                  <Loader2 className="h-16 w-16 text-primary/50 mx-auto mb-4 animate-spin" />
                  <p className="text-lg text-muted-foreground">Cargando pedidos...</p>
                </div>
              ) : locationOrders.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <ChefHat className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">No hay pedidos pendientes en {selectedLocationName}</p>
                </div>
              ) : (
                locationOrders.map((order) => {
                  const elapsed = getElapsedTime(order.createdAt)
                  const isOverdue = elapsed > order.estimatedTime
                  const nextStatus = getNextStatus(order.status)

                  return (
                    <Card
                      key={order.id}
                      className={cn("p-5", isOverdue && order.status !== "ready" && "border-accent border-2")}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-2xl font-bold text-primary">#{order.orderNumber}</span>
                            <Badge className={getStatusColor(order.status)}>{getStatusLabel(order.status)}</Badge>
                          </div>
                          {order.tableNumber && <p className="text-sm text-muted-foreground">{order.tableNumber}</p>}
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className={cn("h-4 w-4", isOverdue ? "text-accent" : "text-muted-foreground")} />
                            <span className={cn("font-medium", isOverdue && "text-accent")}>{elapsed} min</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Est: {order.estimatedTime} min</p>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-start p-3 bg-muted/50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-sm text-primary">
                                {item.quantity}x {item.name}
                              </p>
                              {item.notes && <p className="text-xs text-accent mt-1 font-medium">Nota: {item.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>

                      {nextStatus && (
                        <Button
                          className={cn(
                            "w-full",
                            nextStatus === "preparing" && "bg-cta hover:bg-cta/90 text-cta-foreground",
                            nextStatus === "ready" && "bg-primary hover:bg-primary/90",
                            nextStatus === "delivered" && "bg-primary hover:bg-primary/90",
                          )}
                          onClick={() => updateOrderStatus(order.id, nextStatus)}
                        >
                          {getActionLabel(order.status)}
                        </Button>
                      )}
                    </Card>
                  )
                })
              )}
            </div>
          </div>
        </main>
      </div>
    </RoleProtected>
  )
}
