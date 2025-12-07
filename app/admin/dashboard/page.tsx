"use client"

import { AdminProtected } from "@/components/admin-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, DollarSign, ShoppingBag, TrendingUp, ChefHat, BarChart3 } from "lucide-react"
import Link from "next/link"
import { useAuthStore } from "@/lib/auth-store"

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user)

  return (
    <AdminProtected>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 py-8 px-4">
          <div className="container mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-primary">
                {user?.role === "admin" && "Dashboard de Administrador"}
                {user?.role === "manager" && "Dashboard de Gerencia"}
                {user?.role === "employee" && "Dashboard de Empleado"}
              </h1>
              <p className="text-muted-foreground mt-2">
                {user?.role === "admin" && "Control total del sistema - Gestión de mesas, POS y reportes"}
                {user?.role === "manager" && "Análisis de rendimiento y estadísticas de los locales"}
                {user?.role === "employee" && "Sistema de cocina (KDS) y gestión de caja"}
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-2xl font-bold text-primary">48</span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Mesas Ocupadas</h3>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-cta/10 rounded-lg">
                    <ShoppingBag className="h-6 w-6 text-cta" />
                  </div>
                  <span className="text-2xl font-bold text-primary">127</span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Pedidos Activos</h3>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-accent" />
                  </div>
                  <span className="text-2xl font-bold text-primary">€8,542</span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Ingresos Hoy</h3>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-cta/10 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-cta" />
                  </div>
                  <span className="text-2xl font-bold text-primary">+18%</span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">vs Ayer</h3>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {user?.role === "admin" && (
                <>
                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Gestión de Mesas</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Controla el estado de todas las mesas en tiempo real para los tres locales
                    </p>
                    <Link href="/admin/mesas">
                      <Button className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">Ir a Mesas</Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">POS Digital</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Sistema de punto de venta para procesar pedidos y pagos
                    </p>
                    <Link href="/admin/pos">
                      <Button className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">Abrir POS</Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Registro de Caja</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Consulta ventas, ingresos y cierre de caja de cada local
                    </p>
                    <Link href="/admin/caja">
                      <Button className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">Ir a Caja</Button>
                    </Link>
                  </Card>
                </>
              )}

              {user?.role === "manager" && (
                <>
                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Análisis de Ventas</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Reportes detallados de ingresos y rendimiento por local
                    </p>
                    <Link href="/admin/analytics">
                      <Button className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Ver Análisis
                      </Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Gestión de Mesas</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Visualiza el estado de las mesas en los tres locales
                    </p>
                    <Link href="/admin/mesas">
                      <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                        Ver Mesas
                      </Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Reservas</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Gestiona las reservas de todos los locales
                    </p>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                      Ver Reservas
                    </Button>
                  </Card>
                </>
              )}

              {user?.role === "employee" && (
                <>
                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Cocina (KDS)</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Sistema de pantalla de cocina para gestionar pedidos en preparación
                    </p>
                    <Link href="/admin/cocina">
                      <Button className="w-full bg-cta hover:bg-cta/90 text-cta-foreground">
                        <ChefHat className="h-4 w-4 mr-2" />
                        Abrir KDS
                      </Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Gestión de Caja</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Acceso limitado para registrar transacciones del día
                    </p>
                    <Link href="/admin/caja">
                      <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                        Ir a Caja
                      </Button>
                    </Link>
                  </Card>

                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4 text-primary">Pedidos Activos</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Lista de pedidos en curso para {user?.location || "tu local"}
                    </p>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                      Ver Pedidos
                    </Button>
                  </Card>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </AdminProtected>
  )
}
