import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/locations/:id/tables
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    // Buscar location por ID o slug
    const location = await prisma.location.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    })

    if (!location) {
      return NextResponse.json(
        { error: "Local no encontrado" },
        { status: 404 }
      )
    }

    const where: any = {
      locationId: location.id,
    }

    if (status) {
      where.status = status.toUpperCase()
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

// PUT /api/locations/:id/tables - Actualizar estado de mesa
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { tableId, status } = await request.json()

    if (!tableId || !status) {
      return NextResponse.json(
        { error: "tableId y status son requeridos" },
        { status: 400 }
      )
    }

    const table = await prisma.table.update({
      where: { id: tableId },
      data: {
        status: status.toUpperCase(),
      },
    })

    return NextResponse.json(table)
  } catch (error) {
    console.error("Error actualizando mesa:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
