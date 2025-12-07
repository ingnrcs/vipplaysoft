import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// POST /api/table-sessions/orders - Agregar pedido a la cuenta de mesa
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { sessionCode, items, notes } = data

    if (!sessionCode || !items || items.length === 0) {
      return NextResponse.json(
        { error: "Código de sesión e items son requeridos" },
        { status: 400 }
      )
    }

    // Buscar la sesión
    const session = await prisma.tableSession.findUnique({
      where: { sessionCode: sessionCode.toUpperCase() },
      include: {
        table: true,
        orders: true,
      },
    })

    if (!session) {
      return NextResponse.json(
        { error: "Sesión no encontrada" },
        { status: 404 }
      )
    }

    if (session.status !== "OPEN") {
      return NextResponse.json(
        { error: "Esta cuenta ya no está abierta para nuevos pedidos" },
        { status: 400 }
      )
    }

    // Calcular el siguiente número de orden dentro de la sesión
    const orderNumber = session.orders.length + 1

    // Calcular subtotal del pedido
    let orderSubtotal = 0
    const orderItems = items.map((item: any) => {
      const itemTotal = item.price * item.quantity
      orderSubtotal += itemTotal
      return {
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        notes: item.notes || null,
      }
    })

    // Crear el pedido
    const order = await prisma.tableSessionOrder.create({
      data: {
        tableSessionId: session.id,
        orderNumber,
        notes,
        items: {
          create: orderItems,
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

    // Actualizar totales de la sesión
    const newSubtotal = Number(session.subtotal) + orderSubtotal
    const newTax = newSubtotal * 0.1
    const newTotal = newSubtotal + newTax

    await prisma.tableSession.update({
      where: { id: session.id },
      data: {
        subtotal: newSubtotal,
        tax: newTax,
        total: newTotal,
      },
    })

    // Crear orden en KDS para la cocina
    await prisma.kDSOrder.create({
      data: {
        orderNumber: Date.now(), // Número único
        locationId: session.locationId,
        tableNumber: session.table.number,
        status: "NEW",
        estimatedTime: 15,
        items: {
          create: orderItems.map((item: any) => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            notes: item.notes,
          })),
        },
      },
    })

    return NextResponse.json({
      order,
      session: {
        subtotal: newSubtotal,
        tax: newTax,
        total: newTotal,
      },
    }, { status: 201 })
  } catch (error) {
    console.error("Error creando pedido:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
