"use client"

import { useState } from "react"
import { RoleProtected } from "@/components/role-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, TrendingDown, DollarSign, Users, ShoppingBag, Calendar, BarChart3, MapPin } from "lucide-react"
import { useReservationStore } from "@/lib/reservation-store"

export default function AnalyticsPage() {
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [timePeriod, setTimePeriod] = useState("today")
  const reservations = useReservationStore((state) => state.reservations)

  const analyticsData = {
    "La Playa": {
      revenue: { today: 8542, yesterday: 7234, week: 52341, month: 218567 },
      orders: { today: 127, yesterday: 118, week: 845, month: 3421 },
      customers: { today: 342, yesterday: 298, week: 2103, month: 8567 },
      avgTicket: { today: 67.23, yesterday: 61.31, week: 61.94, month: 63.91 },
      topItems: [
        { name: "Risotto de Hongos", sales: 145, revenue: 3190 },
        { name: "Salmón a la Parrilla", sales: 132, revenue: 3432 },
        { name: "Mojito Clásico", sales: 234, revenue: 2808 },
      ],
      hourlyPeaks: [
        { hour: "12:00-14:00", orders: 45 },
        { hour: "20:00-22:00", orders: 62 },
        { hour: "22:00-00:00", orders: 20 },
      ],
    },
    "Sport Bar": {
      revenue: { today: 6234, yesterday: 6789, week: 42156, month: 175234 },
      orders: { today: 98, yesterday: 105, week: 678, month: 2789 },
      customers: { today: 267, yesterday: 289, week: 1789, month: 7234 },
      avgTicket: { today: 63.61, yesterday: 64.66, week: 62.18, month: 62.84 },
      topItems: [
        { name: "Pasta Carbonara", sales: 123, revenue: 2337 },
        { name: "Filete Mignon", sales: 87, revenue: 2784 },
        { name: "Margarita Premium", sales: 156, revenue: 2184 },
      ],
      hourlyPeaks: [
        { hour: "13:00-15:00", orders: 38 },
        { hour: "19:30-21:30", orders: 47 },
        { hour: "21:30-23:30", orders: 13 },
      ],
    },
    "Salón de Eventos": {
      revenue: { today: 5678, yesterday: 5234, week: 38924, month: 162345 },
      orders: { today: 89, yesterday: 82, week: 589, month: 2456 },
      customers: { today: 234, yesterday: 221, week: 1567, month: 6789 },
      avgTicket: { today: 63.8, yesterday: 63.83, week: 66.08, month: 66.11 },
      topItems: [
        { name: "Paella Valenciana", sales: 98, revenue: 2744 },
        { name: "Ceviche de Pescado", sales: 76, revenue: 1216 },
        { name: "Old Fashioned", sales: 134, revenue: 2010 },
      ],
      hourlyPeaks: [
        { hour: "12:30-14:30", orders: 34 },
        { hour: "20:30-22:30", orders: 42 },
        { hour: "22:30-00:00", orders: 13 },
      ],
    },
  }

  const getTotalData = () => {
    const locations = ["La Playa", "Sport Bar", "Salón de Eventos"] as const // Updated location names
    return {
      revenue: {
        today: locations.reduce((sum, loc) => sum + analyticsData[loc].revenue.today, 0),
        yesterday: locations.reduce((sum, loc) => sum + analyticsData[loc].revenue.yesterday, 0),
        week: locations.reduce((sum, loc) => sum + analyticsData[loc].revenue.week, 0),
        month: locations.reduce((sum, loc) => sum + analyticsData[loc].revenue.month, 0),
      },
      orders: {
        today: locations.reduce((sum, loc) => sum + analyticsData[loc].orders.today, 0),
        yesterday: locations.reduce((sum, loc) => sum + analyticsData[loc].orders.yesterday, 0),
        week: locations.reduce((sum, loc) => sum + analyticsData[loc].orders.week, 0),
        month: locations.reduce((sum, loc) => sum + analyticsData[loc].orders.month, 0),
      },
      customers: {
        today: locations.reduce((sum, loc) => sum + analyticsData[loc].customers.today, 0),
        yesterday: locations.reduce((sum, loc) => sum + analyticsData[loc].customers.yesterday, 0),
        week: locations.reduce((sum, loc) => sum + analyticsData[loc].customers.week, 0),
        month: locations.reduce((sum, loc) => sum + analyticsData[loc].customers.month, 0),
      },
      avgTicket: {
        today: locations.reduce((sum, loc) => sum + analyticsData[loc].avgTicket.today, 0) / locations.length,
        yesterday: locations.reduce((sum, loc) => sum + analyticsData[loc].avgTicket.yesterday, 0) / locations.length,
        week: locations.reduce((sum, loc) => sum + analyticsData[loc].avgTicket.week, 0) / locations.length,
        month: locations.reduce((sum, loc) => sum + analyticsData[loc].avgTicket.month, 0) / locations.length,
      },
    }
  }

  const currentData =
    selectedLocation === "all" ? getTotalData() : analyticsData[selectedLocation as keyof typeof analyticsData]

  const getTimePeriodValue = (data: any) => {
    switch (timePeriod) {
      case "today":
        return data.today
      case "week":
        return data.week
      case "month":
        return data.month
      default:
        return data.today
    }
  }

  const calculateChange = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100
    return change.toFixed(1)
  }

  const revenueChange = calculateChange(currentData.revenue.today, currentData.revenue.yesterday)
  const ordersChange = calculateChange(currentData.orders.today, currentData.orders.yesterday)
  const customersChange = calculateChange(currentData.customers.today, currentData.customers.yesterday)

  return (
    <RoleProtected allowedRoles={["admin", "manager"]}>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 py-8 px-4">
          <div className="container mx-auto">
            <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold text-primary">Dashboard de Análisis</h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Select value={timePeriod} onValueChange={setTimePeriod}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="week">Esta Semana</SelectItem>
                    <SelectItem value="month">Este Mes</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los Locales</SelectItem>
                    <SelectItem value="La Playa">La Playa</SelectItem>
                    <SelectItem value="Sport Bar">Sport Bar</SelectItem>
                    <SelectItem value="Salón de Eventos">Salón de Eventos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-cta/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-cta" />
                  </div>
                  <div
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      Number.parseFloat(revenueChange) >= 0 ? "text-cta" : "text-accent"
                    }`}
                  >
                    {Number.parseFloat(revenueChange) >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {Math.abs(Number.parseFloat(revenueChange))}%
                  </div>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Ingresos</h3>
                <p className="text-2xl font-bold text-primary">
                  €{getTimePeriodValue(currentData.revenue).toLocaleString()}
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <ShoppingBag className="h-6 w-6 text-primary" />
                  </div>
                  <div
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      Number.parseFloat(ordersChange) >= 0 ? "text-cta" : "text-accent"
                    }`}
                  >
                    {Number.parseFloat(ordersChange) >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {Math.abs(Number.parseFloat(ordersChange))}%
                  </div>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Pedidos</h3>
                <p className="text-2xl font-bold text-primary">
                  {getTimePeriodValue(currentData.orders).toLocaleString()}
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      Number.parseFloat(customersChange) >= 0 ? "text-cta" : "text-accent"
                    }`}
                  >
                    {Number.parseFloat(customersChange) >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {Math.abs(Number.parseFloat(customersChange))}%
                  </div>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Clientes</h3>
                <p className="text-2xl font-bold text-primary">
                  {getTimePeriodValue(currentData.customers).toLocaleString()}
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-cta/10 rounded-lg">
                    <Calendar className="h-6 w-6 text-cta" />
                  </div>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Ticket Promedio</h3>
                <p className="text-2xl font-bold text-primary">
                  €{getTimePeriodValue(currentData.avgTicket).toFixed(2)}
                </p>
              </Card>
            </div>

            {/* Detailed Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Top Selling Items */}
              {selectedLocation !== "all" && (
                <Card className="p-6">
                  <h2 className="text-xl font-semibold mb-6 text-primary">Productos Más Vendidos</h2>
                  <div className="space-y-4">
                    {analyticsData[selectedLocation as keyof typeof analyticsData].topItems.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                            #{idx + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-primary">{item.name}</p>
                            <p className="text-sm text-muted-foreground">{item.sales} unidades</p>
                          </div>
                        </div>
                        <p className="font-bold text-cta">€{item.revenue}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Hourly Peaks */}
              {selectedLocation !== "all" && (
                <Card className="p-6">
                  <h2 className="text-xl font-semibold mb-6 text-primary">Horas Pico</h2>
                  <div className="space-y-4">
                    {analyticsData[selectedLocation as keyof typeof analyticsData].hourlyPeaks.map((peak, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-primary">{peak.hour}</span>
                          <span className="font-semibold text-cta">{peak.orders} pedidos</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                          <div
                            className="h-full bg-cta rounded-full"
                            style={{ width: `${(peak.orders / 70) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Location Comparison - Only when "all" is selected */}
              {selectedLocation === "all" && (
                <Card className="p-6 lg:col-span-2">
                  <h2 className="text-xl font-semibold mb-6 text-primary">Comparativa entre Locales</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(["La Playa", "Sport Bar", "Salón de Eventos"] as const).map((location) => {
                      const locData = analyticsData[location]
                      return (
                        <div key={location} className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-2 mb-4">
                            <MapPin className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold text-primary">{location}</h3>
                          </div>
                          <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Ingresos:</span>
                              <span className="font-semibold text-cta">€{locData.revenue.today.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Pedidos:</span>
                              <span className="font-semibold text-primary">{locData.orders.today}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Clientes:</span>
                              <span className="font-semibold text-primary">{locData.customers.today}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Ticket Prom:</span>
                              <span className="font-semibold text-primary">€{locData.avgTicket.today.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              )}
            </div>

            {/* Reservations Summary */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6 text-primary">Resumen de Reservas</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-3xl font-bold text-primary mb-2">{reservations.length}</p>
                  <p className="text-sm text-muted-foreground">Total Reservas</p>
                </div>
                <div className="p-4 bg-cta/10 rounded-lg text-center border border-cta/30">
                  <p className="text-3xl font-bold text-cta mb-2">
                    {reservations.filter((r) => r.status === "confirmed").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Confirmadas</p>
                </div>
                <div className="p-4 bg-accent/10 rounded-lg text-center border border-accent/30">
                  <p className="text-3xl font-bold text-accent mb-2">
                    {reservations.filter((r) => r.status === "pending").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pendientes</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-3xl font-bold text-primary mb-2">
                    {reservations.filter((r) => r.purpose === "birthday").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Celebraciones</p>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </RoleProtected>
  )
}
