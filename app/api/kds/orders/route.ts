import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/kds/orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const status = searchParams.get("status")

    const where: any = {
      status: {
        not: "DELIVERED", // Por defecto, no mostrar entregados
      },
    }

    if (locationId) {
      where.locationId = locationId
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    const orders = await prisma.kDSOrder.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        location: true,
        posOrder: {
          select: {
            id: true,
            tableId: true,
            table: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc", // Más antiguos primero
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error obteniendo órdenes KDS:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
