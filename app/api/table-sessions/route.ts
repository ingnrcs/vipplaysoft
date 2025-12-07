import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// Generar código de sesión único (6 caracteres alfanuméricos)
function generateSessionCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // Sin I, O, 0, 1 para evitar confusión
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// GET /api/table-sessions - Obtener sesión por código o listar sesiones activas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")
    const locationId = searchParams.get("locationId")
    const status = searchParams.get("status")

    if (code) {
      // Buscar sesión por código
      const session = await prisma.tableSession.findUnique({
        where: { sessionCode: code.toUpperCase() },
        include: {
          table: {
            include: {
              location: true,
            },
          },
          orders: {
            include: {
              items: {
                include: {
                  product: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      })

      if (!session) {
        return NextResponse.json(
          { error: "Código de mesa no encontrado" },
          { status: 404 }
        )
      }

      return NextResponse.json(session)
    }

    // Listar sesiones activas por local
    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    if (status) {
      where.status = status.toUpperCase()
    } else {
      where.status = { in: ["OPEN", "PENDING_PAYMENT"] }
    }

    const sessions = await prisma.tableSession.findMany({
      where,
      include: {
        table: true,
        orders: {
          include: {
            items: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error("Error obteniendo sesiones:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/table-sessions - Crear nueva sesión de mesa
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Verificar que la mesa existe y está disponible
    const table = await prisma.table.findUnique({
      where: { id: data.tableId },
      include: { location: true },
    })

    if (!table) {
      return NextResponse.json(
        { error: "Mesa no encontrada" },
        { status: 404 }
      )
    }

    // Verificar que no haya una sesión activa en esa mesa
    const existingSession = await prisma.tableSession.findFirst({
      where: {
        tableId: data.tableId,
        status: { in: ["OPEN", "PENDING_PAYMENT"] },
      },
    })

    if (existingSession) {
      return NextResponse.json(
        { error: "Ya existe una cuenta abierta en esta mesa", session: existingSession },
        { status: 400 }
      )
    }

    // Generar código único
    let sessionCode = generateSessionCode()
    let attempts = 0
    while (attempts < 10) {
      const existing = await prisma.tableSession.findUnique({
        where: { sessionCode },
      })
      if (!existing) break
      sessionCode = generateSessionCode()
      attempts++
    }

    // Crear la sesión
    const session = await prisma.tableSession.create({
      data: {
        sessionCode,
        tableId: data.tableId,
        locationId: table.locationId,
        customerName: data.customerName,
        guests: data.guests || 1,
      },
      include: {
        table: {
          include: {
            location: true,
          },
        },
      },
    })

    // Actualizar estado de la mesa a OCCUPIED
    await prisma.table.update({
      where: { id: data.tableId },
      data: { status: "OCCUPIED" },
    })

    return NextResponse.json(session, { status: 201 })
  } catch (error) {
    console.error("Error creando sesión:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// PATCH /api/table-sessions - Actualizar sesión (cerrar cuenta, agregar propina, etc.)
export async function PATCH(request: NextRequest) {
  try {
    const data = await request.json()
    const { sessionId, action, ...updateData } = data

    if (!sessionId) {
      return NextResponse.json(
        { error: "ID de sesión requerido" },
        { status: 400 }
      )
    }

    const session = await prisma.tableSession.findUnique({
      where: { id: sessionId },
      include: { orders: { include: { items: true } } },
    })

    if (!session) {
      return NextResponse.json(
        { error: "Sesión no encontrada" },
        { status: 404 }
      )
    }

    let updatedSession

    switch (action) {
      case "request_bill":
        // Solicitar la cuenta
        updatedSession = await prisma.tableSession.update({
          where: { id: sessionId },
          data: { status: "PENDING_PAYMENT" },
          include: { table: true, orders: { include: { items: true } } },
        })
        break

      case "pay":
        // Pagar y cerrar cuenta
        updatedSession = await prisma.tableSession.update({
          where: { id: sessionId },
          data: {
            status: "PAID",
            tip: updateData.tip || 0,
            closedAt: new Date(),
          },
          include: { table: true },
        })

        // Liberar la mesa
        await prisma.table.update({
          where: { id: session.tableId },
          data: { status: "AVAILABLE" },
        })
        break

      case "cancel":
        // Cancelar sesión
        updatedSession = await prisma.tableSession.update({
          where: { id: sessionId },
          data: {
            status: "CANCELLED",
            closedAt: new Date(),
          },
        })

        // Liberar la mesa
        await prisma.table.update({
          where: { id: session.tableId },
          data: { status: "AVAILABLE" },
        })
        break

      default:
        // Actualización general
        updatedSession = await prisma.tableSession.update({
          where: { id: sessionId },
          data: updateData,
          include: { table: true, orders: { include: { items: true } } },
        })
    }

    return NextResponse.json(updatedSession)
  } catch (error) {
    console.error("Error actualizando sesión:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
