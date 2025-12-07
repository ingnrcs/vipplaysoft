import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const period = searchParams.get("period") || "today" // today, week, month

    // Calcular fechas según el período
    const now = new Date()
    let startDate = new Date()

    if (period === "today") {
      startDate.setHours(0, 0, 0, 0)
    } else if (period === "week") {
      startDate.setDate(now.getDate() - 7)
    } else if (period === "month") {
      startDate.setMonth(now.getMonth() - 1)
    }

    const where: any = {
      createdAt: {
        gte: startDate,
      },
      status: "PAID",
    }

    if (locationId) {
      where.locationId = locationId
    }

    // Obtener órdenes POS
    const posOrders = await prisma.pOSOrder.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        location: true,
      },
    })

    // Calcular métricas
    const totalRevenue = posOrders.reduce(
      (acc, order) => acc + Number(order.total),
      0
    )
    const totalOrders = posOrders.length
    const totalTips = posOrders.reduce(
      (acc, order) => acc + Number(order.tip),
      0
    )
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Productos más vendidos
    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {}

    posOrders.forEach((order) => {
      order.items.forEach((item) => {
        const productId = item.productId
        const productName = item.product?.name || "Desconocido"
        if (!productSales[productId]) {
          productSales[productId] = { name: productName, quantity: 0, revenue: 0 }
        }
        productSales[productId].quantity += item.quantity
        productSales[productId].revenue += Number(item.price) * item.quantity
      })
    })

    const topProducts = Object.entries(productSales)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)

    // Ventas por local
    const salesByLocation: Record<string, number> = {}
    posOrders.forEach((order) => {
      const locationName = order.location?.name || "Sin local"
      salesByLocation[locationName] = (salesByLocation[locationName] || 0) + Number(order.total)
    })

    // Ventas por método de pago
    const salesByPayment: Record<string, number> = {}
    posOrders.forEach((order) => {
      salesByPayment[order.paymentMethod] = (salesByPayment[order.paymentMethod] || 0) + Number(order.total)
    })

    // Reservas del período
    const reservations = await prisma.reservation.count({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
    })

    // Usuarios nuevos
    const newUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
    })

    return NextResponse.json({
      period,
      summary: {
        totalRevenue,
        totalOrders,
        totalTips,
        avgTicket,
        reservations,
        newUsers,
      },
      topProducts,
      salesByLocation,
      salesByPayment,
    })
  } catch (error) {
    console.error("Error obteniendo analytics:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
