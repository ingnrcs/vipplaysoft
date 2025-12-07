import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// PATCH /api/tables/[id] - Actualizar mesa
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()

    const table = await prisma.table.update({
      where: { id },
      data: {
        status: data.status,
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
