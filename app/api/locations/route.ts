import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/locations
export async function GET() {
  try {
    const locations = await prisma.location.findMany({
      where: {
        isActive: true,
      },
      include: {
        _count: {
          select: {
            tables: true,
            reservations: true,
          },
        },
      },
    })

    return NextResponse.json(locations)
  } catch (error) {
    console.error("Error obteniendo locales:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
