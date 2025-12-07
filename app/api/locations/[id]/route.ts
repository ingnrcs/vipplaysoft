import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/locations/:id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Buscar por ID o por slug
    const location = await prisma.location.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        tables: {
          orderBy: {
            number: "asc",
          },
        },
        _count: {
          select: {
            reservations: true,
          },
        },
      },
    })

    if (!location) {
      return NextResponse.json(
        { error: "Local no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json(location)
  } catch (error) {
    console.error("Error obteniendo local:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
