import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/reservations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const date = searchParams.get("date")
    const status = searchParams.get("status")

    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    if (date) {
      // Filtrar por fecha específica
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)

      where.date = {
        gte: startDate,
        lte: endDate,
      }
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    const reservations = await prisma.reservation.findMany({
      where,
      include: {
        location: true,
        table: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    })

    return NextResponse.json(reservations)
  } catch (error) {
    console.error("Error obteniendo reservas:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/reservations
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Buscar el local por nombre o slug si no viene el ID
    let locationId = data.locationId
    if (!locationId && data.location) {
      const location = await prisma.location.findFirst({
        where: {
          OR: [{ name: data.location }, { slug: data.location }],
        },
      })
      if (location) {
        locationId = location.id
      }
    }

    if (!locationId) {
      return NextResponse.json(
        { error: "Local no encontrado" },
        { status: 400 }
      )
    }

    const reservation = await prisma.reservation.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        date: new Date(data.date),
        time: data.time,
        guests: data.guests,
        locationId,
        tableId: data.tableId || null,
        userId: data.userId || null,
        purpose: data.purpose?.toUpperCase() || "REGULAR",
        notes: data.notes,
        status: "PENDING",
      },
      include: {
        location: true,
        table: true,
      },
    })

    return NextResponse.json(reservation, { status: 201 })
  } catch (error) {
    console.error("Error creando reserva:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
