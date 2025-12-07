import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/pos/orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const status = searchParams.get("status")
    const date = searchParams.get("date")

    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    if (date) {
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)

      where.createdAt = {
        gte: startDate,
        lte: endDate,
      }
    }

    const orders = await prisma.pOSOrder.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        staff: {
          select: {
            id: true,
            username: true,
          },
        },
        location: true,
        table: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error obteniendo órdenes POS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/pos/orders
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Calcular totales
    const subtotal = data.items.reduce(
      (acc: number, item: any) => acc + item.price * item.quantity,
      0
    )
    const tax = subtotal * 0.1 // 10% IVA
    const tip = data.tip || 0
    const total = subtotal + tax + tip

    // Obtener siguiente número de orden POS
    const lastOrder = await prisma.pOSOrder.findFirst({
      orderBy: { orderNumber: "desc" },
    })
    const orderNumber = (lastOrder?.orderNumber || 100) + 1

    const posOrder = await prisma.pOSOrder.create({
      data: {
        orderNumber,
        staffId: data.staffId,
        locationId: data.locationId,
        tableId: data.tableId || null,
        subtotal,
        tax,
        tip,
        total,
        paymentMethod: data.paymentMethod?.toUpperCase() || "CASH",
        status: "PENDING",
        items: {
          create: data.items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            notes: item.notes,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        location: true,
        table: true,
      },
    })

    // Crear orden KDS automáticamente
    await prisma.kDSOrder.create({
      data: {
        orderNumber,
        posOrderId: posOrder.id,
        staffId: data.staffId,
        locationId: data.locationId,
        tableNumber: data.tableNumber || null,
        status: "NEW",
        estimatedTime: 15,
        items: {
          create: data.items.map((item: any) => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            notes: item.notes,
          })),
        },
      },
    })

    // Actualizar estado de mesa si existe
    if (data.tableId) {
      await prisma.table.update({
        where: { id: data.tableId },
        data: { status: "OCCUPIED" },
      })
    }

    return NextResponse.json(posOrder, { status: 201 })
  } catch (error) {
    console.error("Error creando orden POS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
