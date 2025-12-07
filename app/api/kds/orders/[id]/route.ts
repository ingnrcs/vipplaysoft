import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/kds/orders/:id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const order = await prisma.kDSOrder.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        location: true,
        posOrder: true,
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
    console.error("Error obteniendo orden KDS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PUT /api/kds/orders/:id - Cambiar estado
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()

    if (!status) {
      return NextResponse.json(
        { error: "status es requerido" },
        { status: 400 }
      )
    }

    const updateData: any = {
      status: status.toUpperCase(),
    }

    // Actualizar timestamps según el estado
    if (status.toUpperCase() === "PREPARING") {
      updateData.startedAt = new Date()
    } else if (status.toUpperCase() === "READY") {
      updateData.readyAt = new Date()
    } else if (status.toUpperCase() === "DELIVERED") {
      updateData.deliveredAt = new Date()
    }

    const order = await prisma.kDSOrder.update({
      where: { id },
      data: updateData,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        location: true,
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error actualizando orden KDS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
