import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/orders - Listar pedidos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const status = searchParams.get("status")

    const where: any = {}

    if (userId) {
      where.userId = userId
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error obteniendo pedidos:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/orders - Crear pedido
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Calcular totales
    const subtotal = data.items.reduce(
      (acc: number, item: any) => acc + item.price * item.quantity,
      0
    )
    const tax = subtotal * 0.1 // 10% IVA
    const total = subtotal + tax
    const pointsEarned = Math.floor(total)

    // Obtener el siguiente número de orden
    const lastOrder = await prisma.order.findFirst({
      orderBy: { orderNumber: "desc" },
    })
    const orderNumber = (lastOrder?.orderNumber || 0) + 1

    // Obtener el local (usar el primero por defecto para pedidos online)
    let locationId = data.locationId
    if (!locationId) {
      const defaultLocation = await prisma.location.findFirst({
        where: { isActive: true },
      })
      locationId = defaultLocation?.id
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: data.userId,
        subtotal,
        tax,
        total,
        pointsEarned,
        pointsUsed: data.pointsUsed || 0,
        notes: data.notes,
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
      },
    })

    // Crear orden KDS para la cocina
    if (locationId) {
      await prisma.kDSOrder.create({
        data: {
          orderNumber,
          locationId,
          tableNumber: data.tableNumber || "Online",
          status: "NEW",
          estimatedTime: 15,
          items: {
            create: data.items.map((item: any) => ({
              productId: item.productId,
              name: item.name || "Producto",
              quantity: item.quantity,
              notes: item.notes,
            })),
          },
        },
      })
    }

    // Actualizar puntos del usuario
    if (data.userId) {
      await prisma.user.update({
        where: { id: data.userId },
        data: {
          points: {
            increment: pointsEarned - (data.pointsUsed || 0),
          },
        },
      })
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error("Error creando pedido:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
