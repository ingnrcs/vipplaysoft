import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/pos/orders/:id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const order = await prisma.pOSOrder.findUnique({
      where: { id },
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
        kdsOrder: true,
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: "Orden no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error obteniendo orden POS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PUT /api/pos/orders/:id - Pagar o actualizar orden
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()

    const updateData: any = {}

    if (data.status) {
      updateData.status = data.status.toUpperCase()
      if (data.status.toUpperCase() === "PAID") {
        updateData.paidAt = new Date()
      }
    }

    if (data.paymentMethod) {
      updateData.paymentMethod = data.paymentMethod.toUpperCase()
    }

    if (data.tip !== undefined) {
      const order = await prisma.pOSOrder.findUnique({ where: { id } })
      if (order) {
        updateData.tip = data.tip
        updateData.total = Number(order.subtotal) + Number(order.tax) + data.tip
      }
    }

    const updatedOrder = await prisma.pOSOrder.update({
      where: { id },
      data: updateData,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        table: true,
      },
    })

    // Si se pagó, liberar la mesa
    if (data.status?.toUpperCase() === "PAID" && updatedOrder.tableId) {
      await prisma.table.update({
        where: { id: updatedOrder.tableId },
        data: { status: "AVAILABLE" },
      })
    }

    return NextResponse.json(updatedOrder)
  } catch (error) {
    console.error("Error actualizando orden POS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
