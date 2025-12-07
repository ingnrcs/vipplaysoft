import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/tables - Listar mesas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")

    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    const tables = await prisma.table.findMany({
      where,
      orderBy: {
        number: "asc",
      },
    })

    return NextResponse.json(tables)
  } catch (error) {
    console.error("Error obteniendo mesas:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
