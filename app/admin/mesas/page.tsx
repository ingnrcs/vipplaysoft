"use client"

import { useState, useEffect } from "react"
import { AdminProtected } from "@/components/admin-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Loader2, RefreshCw, Users, QrCode, Receipt, Copy, Check } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Location {
  id: string
  name: string
  slug: string
}

interface Table {
  id: string
  number: string
  capacity: number
  status: string
  locationId: string
}

interface TableSession {
  id: string
  sessionCode: string
  customerName: string | null
  guests: number
  status: string
  subtotal: number
  tax: number
  total: number
  createdAt: string
  orders: any[]
}

export default function MesasPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [tables, setTables] = useState<Table[]>([])
  const [sessions, setSessions] = useState<TableSession[]>([])
  const [selectedLocationId, setSelectedLocationId] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [openSessionDialog, setOpenSessionDialog] = useState(false)
  const [newSessionGuests, setNewSessionGuests] = useState(2)
  const [newSessionName, setNewSessionName] = useState("")
  const [isCreatingSession, setIsCreatingSession] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    loadLocations()
  }, [])

  useEffect(() => {
    if (selectedLocationId) {
      loadTables()
      loadSessions()
    }
  }, [selectedLocationId])

  const loadLocations = async () => {
    try {
      const response = await fetch("/api/locations")
      if (response.ok) {
        const data = await response.json()
        setLocations(data)
        if (data.length > 0) {
          setSelectedLocationId(data[0].id)
        }
      }
    } catch (error) {
      console.error("Error loading locations:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadTables = async () => {
    try {
      const response = await fetch(`/api/tables?locationId=${selectedLocationId}`)
      if (response.ok) {
        const data = await response.json()
        setTables(data)
      }
    } catch (error) {
      console.error("Error loading tables:", error)
    }
  }

  const loadSessions = async () => {
    try {
      const response = await fetch(`/api/table-sessions?locationId=${selectedLocationId}`)
      if (response.ok) {
        const data = await response.json()
        setSessions(data)
      }
    } catch (error) {
      console.error("Error loading sessions:", error)
    }
  }

  const getTableSession = (tableId: string): TableSession | undefined => {
    return sessions.find((s) => s.tableId === tableId)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-green-500 text-white"
      case "OCCUPIED":
        return "bg-blue-500 text-white"
      case "RESERVED":
        return "bg-purple-500 text-white"
      case "MAINTENANCE":
        return "bg-gray-500 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "Libre"
      case "OCCUPIED":
        return "Ocupada"
      case "RESERVED":
        return "Reservada"
      case "MAINTENANCE":
        return "Mantenimiento"
      default:
        return status
    }
  }

  const openNewSession = async () => {
    if (!selectedTable) return

    setIsCreatingSession(true)
    try {
      const response = await fetch("/api/table-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId: selectedTable.id,
          customerName: newSessionName || null,
          guests: newSessionGuests,
        }),
      })

      if (response.ok) {
        const session = await response.json()
        toast({
          title: "Cuenta abierta",
          description: `Código de mesa: ${session.sessionCode}`,
        })
        setOpenSessionDialog(false)
        setNewSessionName("")
        setNewSessionGuests(2)
        loadTables()
        loadSessions()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "No se pudo abrir la cuenta",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo abrir la cuenta",
        variant: "destructive",
      })
    } finally {
      setIsCreatingSession(false)
    }
  }

  const closeSession = async (sessionId: string, action: "pay" | "cancel") => {
    try {
      const response = await fetch("/api/table-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          action,
        }),
      })

      if (response.ok) {
        toast({
          title: action === "pay" ? "Cuenta pagada" : "Cuenta cancelada",
          description: "La mesa ha sido liberada",
        })
        loadTables()
        loadSessions()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cerrar la cuenta",
        variant: "destructive",
      })
    }
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const stats = {
    total: tables.length,
    ocupadas: tables.filter((t) => t.status === "OCCUPIED").length,
    libres: tables.filter((t) => t.status === "AVAILABLE").length,
    reservadas: tables.filter((t) => t.status === "RESERVED").length,
  }

  if (isLoading) {
    return (
      <AdminProtected>
        <div className="min-h-screen flex flex-col bg-background">
          <AdminHeader />
          <main className="flex-1 flex items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </main>
        </div>
      </AdminProtected>
    )
  }

  return (
    <AdminProtected>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 py-8 px-4">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <h1 className="text-3xl font-bold text-primary">Gestión de Mesas</h1>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    loadTables()
                    loadSessions()
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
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

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Total Mesas</div>
                <div className="text-2xl font-bold text-primary">{stats.total}</div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Ocupadas</div>
                <div className="text-2xl font-bold text-blue-500">{stats.ocupadas}</div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Libres</div>
                <div className="text-2xl font-bold text-green-500">{stats.libres}</div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Reservadas</div>
                <div className="text-2xl font-bold text-purple-500">{stats.reservadas}</div>
              </Card>
            </div>

            {/* Legend */}
            <Card className="p-4 mb-6">
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500"></div>
                  <span className="text-sm">Libre</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-500"></div>
                  <span className="text-sm">Ocupada</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-500"></div>
                  <span className="text-sm">Reservada</span>
                </div>
              </div>
            </Card>

            {/* Tables Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {tables.map((table) => {
                const session = sessions.find(
                  (s) => s.tableId === table.id && (s.status === "OPEN" || s.status === "PENDING_PAYMENT")
                )

                return (
                  <Dialog key={table.id}>
                    <DialogTrigger asChild>
                      <Card
                        className={`p-6 cursor-pointer hover:shadow-lg transition-all ${getStatusColor(table.status)}`}
                        onClick={() => setSelectedTable(table)}
                      >
                        <div className="text-center">
                          <div className="text-2xl font-bold mb-2">{table.number}</div>
                          <div className="text-sm opacity-90 mb-2">{getStatusLabel(table.status)}</div>
                          <div className="text-xs opacity-75">
                            <Users className="h-3 w-3 inline mr-1" />
                            {table.capacity}
                          </div>
                          {session && (
                            <div className="mt-2 text-xs font-mono bg-white/20 rounded px-2 py-1">
                              {session.sessionCode}
                            </div>
                          )}
                        </div>
                      </Card>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle className="text-primary">
                          {table.number}
                        </DialogTitle>
                        <DialogDescription>
                          Capacidad: {table.capacity} personas
                        </DialogDescription>
                      </DialogHeader>

                      {session ? (
                        // Mesa con cuenta abierta
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                            <div className="flex items-center gap-2">
                              <QrCode className="h-5 w-5 text-primary" />
                              <span className="font-mono text-lg font-bold">{session.sessionCode}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => copyCode(session.sessionCode)}
                            >
                              {copiedCode === session.sessionCode ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-xs text-muted-foreground">Estado</Label>
                              <Badge className={session.status === "PENDING_PAYMENT" ? "bg-amber-500" : "bg-blue-500"}>
                                {session.status === "PENDING_PAYMENT" ? "Pidió cuenta" : "Consumiendo"}
                              </Badge>
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Comensales</Label>
                              <div className="text-lg font-semibold text-primary">{session.guests}</div>
                            </div>
                          </div>

                          {session.customerName && (
                            <div>
                              <Label className="text-xs text-muted-foreground">Cliente</Label>
                              <div className="font-medium">{session.customerName}</div>
                            </div>
                          )}

                          <div>
                            <Label className="text-xs text-muted-foreground">Pedidos</Label>
                            <div className="font-medium">{session.orders?.length || 0} pedidos</div>
                          </div>

                          <div className="p-4 bg-primary/5 rounded-lg">
                            <div className="flex justify-between mb-2">
                              <span className="text-muted-foreground">Subtotal</span>
                              <span>{Number(session.subtotal).toFixed(2)}€</span>
                            </div>
                            <div className="flex justify-between mb-2">
                              <span className="text-muted-foreground">IVA (10%)</span>
                              <span>{Number(session.tax).toFixed(2)}€</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold text-primary border-t pt-2">
                              <span>Total</span>
                              <span>{Number(session.total).toFixed(2)}€</span>
                            </div>
                          </div>

                          <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                              variant="outline"
                              className="text-destructive hover:text-destructive"
                              onClick={() => closeSession(session.id, "cancel")}
                            >
                              Cancelar cuenta
                            </Button>
                            <Button
                              className="bg-green-500 hover:bg-green-600"
                              onClick={() => closeSession(session.id, "pay")}
                            >
                              <Receipt className="h-4 w-4 mr-2" />
                              Cobrar
                            </Button>
                          </DialogFooter>
                        </div>
                      ) : table.status === "AVAILABLE" ? (
                        // Mesa libre - abrir cuenta
                        <div className="space-y-4">
                          <p className="text-muted-foreground">
                            Esta mesa está disponible. Abre una cuenta para que los clientes puedan ordenar.
                          </p>

                          <div>
                            <Label htmlFor="guests">Número de comensales</Label>
                            <Input
                              id="guests"
                              type="number"
                              min={1}
                              max={table.capacity}
                              value={newSessionGuests}
                              onChange={(e) => setNewSessionGuests(parseInt(e.target.value) || 1)}
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <Label htmlFor="customerName">Nombre del cliente (opcional)</Label>
                            <Input
                              id="customerName"
                              placeholder="Ej: Mesa de Juan"
                              value={newSessionName}
                              onChange={(e) => setNewSessionName(e.target.value)}
                              className="mt-1"
                            />
                          </div>

                          <Button
                            className="w-full bg-cta hover:bg-cta/90 text-cta-foreground"
                            onClick={openNewSession}
                            disabled={isCreatingSession}
                          >
                            {isCreatingSession ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Abriendo cuenta...
                              </>
                            ) : (
                              <>
                                <QrCode className="h-4 w-4 mr-2" />
                                Abrir cuenta
                              </>
                            )}
                          </Button>
                        </div>
                      ) : (
                        // Mesa reservada u otro estado
                        <div className="space-y-4">
                          <p className="text-muted-foreground">
                            Esta mesa está {getStatusLabel(table.status).toLowerCase()}.
                          </p>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={async () => {
                              await fetch(`/api/tables/${table.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "AVAILABLE" }),
                              })
                              loadTables()
                            }}
                          >
                            Marcar como disponible
                          </Button>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    </AdminProtected>
  )
}
