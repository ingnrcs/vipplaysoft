import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/db"

// GET - Obtener resumen de transacciones por día
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const locationId = searchParams.get("locationId")
    const date = searchParams.get("date") // formato: YYYY-MM-DD

    const where: any = {}

    if (locationId) {
      where.locationId = locationId
    }

    // Definir rango de fecha
    let startOfDay: Date
    let endOfDay: Date

    if (date) {
      startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
    } else {
      // Por defecto, hoy
      startOfDay = new Date()
      startOfDay.setHours(0, 0, 0, 0)
      endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)
    }

    where.createdAt = {
      gte: startOfDay,
      lte: endOfDay,
    }

    const transactions = await prisma.transaction.findMany({
      where,
    })

    // Calcular resúmenes
    let totalVentas = 0
    let totalGastos = 0
    let totalPropinas = 0
    let efectivo = 0
    let tarjeta = 0
    let transferencia = 0

    transactions.forEach((t) => {
      const amount = Number(t.amount)

      switch (t.type) {
        case "SALE":
          totalVentas += amount
          break
        case "EXPENSE":
          totalGastos += Math.abs(amount)
          break
        case "TIP":
          totalPropinas += amount
          break
      }

      switch (t.method) {
        case "CASH":
          efectivo += Math.abs(amount)
          break
        case "CARD":
          tarjeta += Math.abs(amount)
          break
        case "TRANSFER":
          transferencia += Math.abs(amount)
          break
      }
    })

    const summary = {
      date: startOfDay.toISOString().split("T")[0],
      totalVentas,
      totalGastos,
      totalPropinas,
      netTotal: totalVentas + totalPropinas - totalGastos,
      transacciones: transactions.length,
      efectivo,
      tarjeta,
      transferencia,
    }

    return NextResponse.json(summary)
  } catch (error) {
    console.error("Error fetching summary:", error)
    return NextResponse.json(
      { error: "Error al obtener resumen" },
      { status: 500 }
    )
  }
}
