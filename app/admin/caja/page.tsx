"use client"

import { useState, useEffect } from "react"
import { RoleProtected } from "@/components/role-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DollarSign, TrendingUp, TrendingDown, FileText, Calendar, Download, Plus, Lock, Loader2, RefreshCw } from "lucide-react"
import { useAuthStore } from "@/lib/auth-store"
import { toast } from "@/hooks/use-toast"

interface Location {
  id: string
  name: string
  slug: string
}

interface Transaction {
  id: string
  type: "SALE" | "EXPENSE" | "TIP"
  description: string
  amount: number
  method: "CASH" | "CARD" | "TRANSFER"
  tableNumber?: string
  waiter?: string
  createdAt: string
  location: Location
}

interface DailySummary {
  date: string
  totalVentas: number
  totalGastos: number
  totalPropinas: number
  netTotal: number
  transacciones: number
  efectivo: number
  tarjeta: number
  transferencia: number
}

export default function CajaPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [selectedLocationId, setSelectedLocationId] = useState<string>("")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [summary, setSummary] = useState<DailySummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showAddTransactionDialog, setShowAddTransactionDialog] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newTransaction, setNewTransaction] = useState({
    type: "venta" as "venta" | "gasto" | "propina",
    description: "",
    amount: "",
    method: "tarjeta" as "efectivo" | "tarjeta" | "transferencia",
    tableNumber: "",
    waiter: "",
  })

  const user = useAuthStore((state) => state.user)
  const isEmployee = user?.role === "employee"

  // Cargar locales al inicio
  useEffect(() => {
    fetchLocations()
  }, [])

  // Cargar transacciones cuando cambia el local
  useEffect(() => {
    if (selectedLocationId) {
      fetchData()
    }
  }, [selectedLocationId])

  const fetchLocations = async () => {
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
      console.error("Error fetching locations:", error)
    }
  }

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const today = new Date().toISOString().split("T")[0]

      const [transactionsRes, summaryRes] = await Promise.all([
        fetch(`/api/transactions?locationId=${selectedLocationId}&date=${today}`),
        fetch(`/api/transactions/summary?locationId=${selectedLocationId}&date=${today}`),
      ])

      if (transactionsRes.ok) {
        const data = await transactionsRes.json()
        setTransactions(data.map((t: any) => ({
          ...t,
          amount: Number(t.amount),
        })))
      }

      if (summaryRes.ok) {
        const data = await summaryRes.json()
        setSummary(data)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddTransaction = async () => {
    if (!newTransaction.description || !newTransaction.amount) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa todos los campos obligatorios",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newTransaction.type,
          description: newTransaction.description,
          amount: parseFloat(newTransaction.amount),
          method: newTransaction.method,
          locationId: selectedLocationId,
          tableNumber: newTransaction.tableNumber || null,
          waiter: newTransaction.waiter || null,
        }),
      })

      if (response.ok) {
        toast({
          title: "Transacción registrada",
          description: `${newTransaction.type.charAt(0).toUpperCase() + newTransaction.type.slice(1)} de €${newTransaction.amount} añadida exitosamente`,
        })

        setShowAddTransactionDialog(false)
        setNewTransaction({
          type: "venta",
          description: "",
          amount: "",
          method: "tarjeta",
          tableNumber: "",
          waiter: "",
        })

        // Recargar datos
        fetchData()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Error al crear transacción")
      }
    } catch (error: any) {
      console.error("Error creating transaction:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo registrar la transacción",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleExport = () => {
    toast({
      title: "Exportando datos",
      description: "El reporte se descargará en breve",
    })
  }

  const handleCloseCash = () => {
    const locationName = locations.find((l) => l.id === selectedLocationId)?.name
    toast({
      title: "Cierre de caja",
      description: `Caja cerrada para ${locationName} - Total: €${summary?.netTotal.toFixed(2) || "0.00"}`,
    })
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "SALE":
        return "text-green-600"
      case "EXPENSE":
        return "text-red-600"
      case "TIP":
        return "text-blue-600"
      default:
        return "text-foreground"
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "SALE":
        return "Venta"
      case "EXPENSE":
        return "Gasto"
      case "TIP":
        return "Propina"
      default:
        return type
    }
  }

  const getMethodLabel = (method: string) => {
    switch (method) {
      case "CASH":
        return "Efectivo"
      case "CARD":
        return "Tarjeta"
      case "TRANSFER":
        return "Transferencia"
      default:
        return method
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const selectedLocationName = locations.find((l) => l.id === selectedLocationId)?.name || ""

  return (
    <RoleProtected allowedRoles={["admin", "employee"]}>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 py-8 px-4">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-primary">Registro de Caja</h1>
                {isEmployee && (
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Acceso de empleado - Vista limitada
                  </p>
                )}
              </div>

              <div className="flex gap-3 flex-wrap">
                {!isEmployee && (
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
                )}

                <Button
                  variant="outline"
                  size="icon"
                  onClick={fetchData}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                </Button>

                <Button
                  className="bg-cta hover:bg-cta/90 text-cta-foreground"
                  onClick={() => setShowAddTransactionDialog(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Transacción
                </Button>

                {!isEmployee && (
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card className="p-6 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-green-500/20 rounded-lg">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      </div>
                      <Badge className="bg-green-500 text-white">Ventas</Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Ventas del Día</h3>
                    <div className="text-3xl font-bold text-green-600">€{summary?.totalVentas.toFixed(2) || "0.00"}</div>
                  </Card>

                  {!isEmployee && (
                    <Card className="p-6 bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-red-500/20 rounded-lg">
                          <TrendingDown className="h-6 w-6 text-red-600" />
                        </div>
                        <Badge className="bg-red-500 text-white">Gastos</Badge>
                      </div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Gastos del Día</h3>
                      <div className="text-3xl font-bold text-red-600">€{summary?.totalGastos.toFixed(2) || "0.00"}</div>
                    </Card>
                  )}

                  <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-blue-500/20 rounded-lg">
                        <DollarSign className="h-6 w-6 text-blue-600" />
                      </div>
                      <Badge className="bg-blue-500 text-white">Propinas</Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Propinas del Día</h3>
                    <div className="text-3xl font-bold text-blue-600">€{summary?.totalPropinas.toFixed(2) || "0.00"}</div>
                  </Card>

                  <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-purple-500/20 rounded-lg">
                        <FileText className="h-6 w-6 text-purple-600" />
                      </div>
                      <Badge className="bg-purple-500 text-white">Total</Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Total Neto</h3>
                    <div className="text-3xl font-bold text-purple-600">€{summary?.netTotal.toFixed(2) || "0.00"}</div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4 text-primary flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Resumen Diario
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Fecha:</span>
                        <span className="font-medium">{new Date().toLocaleDateString("es-ES")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Transacciones:</span>
                        <span className="font-medium">{summary?.transacciones || 0}</span>
                      </div>
                      <div className="border-t border-border pt-3 mt-3">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm">Efectivo:</span>
                          <span className="font-semibold text-primary">€{summary?.efectivo.toFixed(2) || "0.00"}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm">Tarjeta:</span>
                          <span className="font-semibold text-primary">€{summary?.tarjeta.toFixed(2) || "0.00"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Transferencia:</span>
                          <span className="font-semibold text-primary">€{summary?.transferencia.toFixed(2) || "0.00"}</span>
                        </div>
                      </div>

                      {!isEmployee && (
                        <div className="pt-4 border-t border-border mt-4">
                          <Button
                            variant="outline"
                            className="w-full text-purple-600 border-purple-600 hover:bg-purple-600 hover:text-white"
                            onClick={handleCloseCash}
                          >
                            Cerrar Caja
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>

                  <Card className="lg:col-span-2 p-6">
                    <h3 className="text-lg font-semibold mb-4 text-primary">Métodos de Pago</h3>
                    <div className="space-y-4">
                      {(() => {
                        const total = (summary?.efectivo || 0) + (summary?.tarjeta || 0) + (summary?.transferencia || 0)
                        const efectivoPercent = total > 0 ? ((summary?.efectivo || 0) / total) * 100 : 0
                        const tarjetaPercent = total > 0 ? ((summary?.tarjeta || 0) / total) * 100 : 0
                        const transferenciaPercent = total > 0 ? ((summary?.transferencia || 0) / total) * 100 : 0

                        return (
                          <>
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Efectivo</span>
                                <span className="text-sm font-semibold">{efectivoPercent.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full transition-all"
                                  style={{ width: `${efectivoPercent}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Tarjeta</span>
                                <span className="text-sm font-semibold">{tarjetaPercent.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full transition-all"
                                  style={{ width: `${tarjetaPercent}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Transferencia</span>
                                <span className="text-sm font-semibold">{transferenciaPercent.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className="bg-purple-500 h-2 rounded-full transition-all"
                                  style={{ width: `${transferenciaPercent}%` }}
                                />
                              </div>
                            </div>
                          </>
                        )
                      })()}
                    </div>
                  </Card>
                </div>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4 text-primary">Historial de Transacciones</h3>

                  {transactions.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      No hay transacciones registradas hoy
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Hora</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Descripción</TableHead>
                            <TableHead>Mesa</TableHead>
                            <TableHead>Camarero</TableHead>
                            <TableHead>Método</TableHead>
                            <TableHead className="text-right">Monto</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.map((transaction) => (
                            <TableRow key={transaction.id}>
                              <TableCell className="font-medium">{formatTime(transaction.createdAt)}</TableCell>
                              <TableCell>
                                <Badge
                                  className={
                                    transaction.type === "SALE"
                                      ? "bg-green-500/20 text-green-600 border-green-500"
                                      : transaction.type === "EXPENSE"
                                        ? "bg-red-500/20 text-red-600 border-red-500"
                                        : "bg-blue-500/20 text-blue-600 border-blue-500"
                                  }
                                >
                                  {getTypeLabel(transaction.type)}
                                </Badge>
                              </TableCell>
                              <TableCell>{transaction.description}</TableCell>
                              <TableCell>{transaction.tableNumber || "-"}</TableCell>
                              <TableCell>{transaction.waiter || "-"}</TableCell>
                              <TableCell>{getMethodLabel(transaction.method)}</TableCell>
                              <TableCell className={`text-right font-semibold ${getTransactionColor(transaction.type)}`}>
                                {transaction.amount >= 0 ? "+" : ""}€{transaction.amount.toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </Card>
              </>
            )}
          </div>
        </main>

        {/* Add Transaction Dialog */}
        <Dialog open={showAddTransactionDialog} onOpenChange={setShowAddTransactionDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-primary">Nueva Transacción</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="type" className="text-primary mb-2 block">
                  Tipo de Transacción
                </Label>
                <Select
                  value={newTransaction.type}
                  onValueChange={(value: "venta" | "gasto" | "propina") =>
                    setNewTransaction({ ...newTransaction, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="venta">Venta</SelectItem>
                    {!isEmployee && <SelectItem value="gasto">Gasto</SelectItem>}
                    <SelectItem value="propina">Propina</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description" className="text-primary mb-2 block">
                  Descripción
                </Label>
                <Textarea
                  id="description"
                  placeholder="Descripción de la transacción"
                  value={newTransaction.description}
                  onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                  className="border-primary/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount" className="text-primary mb-2 block">
                    Monto (€)
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={newTransaction.amount}
                    onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                    className="border-primary/20"
                  />
                </div>

                <div>
                  <Label htmlFor="method" className="text-primary mb-2 block">
                    Método
                  </Label>
                  <Select
                    value={newTransaction.method}
                    onValueChange={(value: "efectivo" | "tarjeta" | "transferencia") =>
                      setNewTransaction({ ...newTransaction, method: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="efectivo">Efectivo</SelectItem>
                      <SelectItem value="tarjeta">Tarjeta</SelectItem>
                      <SelectItem value="transferencia">Transferencia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newTransaction.type !== "gasto" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tableNumber" className="text-primary mb-2 block">
                      Mesa (Opcional)
                    </Label>
                    <Input
                      id="tableNumber"
                      placeholder="Ej: M5"
                      value={newTransaction.tableNumber}
                      onChange={(e) => setNewTransaction({ ...newTransaction, tableNumber: e.target.value })}
                      className="border-primary/20"
                    />
                  </div>

                  <div>
                    <Label htmlFor="waiter" className="text-primary mb-2 block">
                      Camarero (Opcional)
                    </Label>
                    <Input
                      id="waiter"
                      placeholder="Nombre"
                      value={newTransaction.waiter}
                      onChange={(e) => setNewTransaction({ ...newTransaction, waiter: e.target.value })}
                      className="border-primary/20"
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddTransactionDialog(false)}>
                Cancelar
              </Button>
              <Button
                className="bg-cta hover:bg-cta/90 text-cta-foreground"
                onClick={handleAddTransaction}
                disabled={isSaving}
              >
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Registrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleProtected>
  )
}
