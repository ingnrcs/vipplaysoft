import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/db"

// GET - Obtener transacciones (con filtros opcionales)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const date = searchParams.get("date") // formato: YYYY-MM-DD
    const type = searchParams.get("type")

    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    if (date) {
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)

      where.createdAt = {
        gte: startOfDay,
        lte: endOfDay,
      }
    } else {
      // Por defecto, transacciones de hoy
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const endOfToday = new Date()
      endOfToday.setHours(23, 59, 59, 999)

      where.createdAt = {
        gte: today,
        lte: endOfToday,
      }
    }

    if (type) {
      where.type = type.toUpperCase()
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        location: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json(
      { error: "Error al obtener transacciones" },
      { status: 500 }
    )
  }
}

// POST - Crear nueva transacción
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, description, amount, method, locationId, tableNumber, waiter, staffId } = body

    // Validaciones
    if (!type || !description || amount === undefined || !method || !locationId) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    // Verificar que el local existe
    const location = await prisma.location.findUnique({
      where: { id: locationId },
    })

    if (!location) {
      // Intentar buscar por nombre
      const locationByName = await prisma.location.findFirst({
        where: { name: locationId },
      })

      if (!locationByName) {
        return NextResponse.json(
          { error: "Local no encontrado" },
          { status: 404 }
        )
      }

      body.locationId = locationByName.id
    }

    // Mapear el método de pago
    const paymentMethodMap: { [key: string]: string } = {
      efectivo: "CASH",
      tarjeta: "CARD",
      transferencia: "TRANSFER",
      cash: "CASH",
      card: "CARD",
      transfer: "TRANSFER",
    }

    // Mapear el tipo de transacción
    const transactionTypeMap: { [key: string]: string } = {
      venta: "SALE",
      gasto: "EXPENSE",
      propina: "TIP",
      sale: "SALE",
      expense: "EXPENSE",
      tip: "TIP",
    }

    const mappedMethod = paymentMethodMap[method.toLowerCase()] || method.toUpperCase()
    const mappedType = transactionTypeMap[type.toLowerCase()] || type.toUpperCase()

    // Para gastos, el monto debe ser negativo
    const finalAmount = mappedType === "EXPENSE"
      ? -Math.abs(parseFloat(amount))
      : Math.abs(parseFloat(amount))

    const transaction = await prisma.transaction.create({
      data: {
        type: mappedType as any,
        description,
        amount: finalAmount,
        method: mappedMethod as any,
        locationId: body.locationId,
        tableNumber: tableNumber || null,
        waiter: waiter || null,
        staffId: staffId || null,
      },
      include: {
        location: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error("Error creating transaction:", error)
    return NextResponse.json(
      { error: "Error al crear transacción" },
      { status: 500 }
    )
  }
}
