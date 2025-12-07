import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/user/points?userId=xxx
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        points: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error obteniendo puntos:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/user/points - Agregar o canjear puntos
export async function POST(request: NextRequest) {
  try {
    const { userId, points, action } = await request.json()

    if (!userId || points === undefined || !action) {
      return NextResponse.json(
        { error: "userId, points y action son requeridos" },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    if (action === "redeem") {
      if (user.points < points) {
        return NextResponse.json(
          { error: "Puntos insuficientes" },
          { status: 400 }
        )
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          points: {
            decrement: points,
          },
        },
        select: {
          id: true,
          points: true,
        },
      })

      return NextResponse.json(updated)
    }

    if (action === "add") {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          points: {
            increment: points,
          },
        },
        select: {
          id: true,
          points: true,
        },
      })

      return NextResponse.json(updated)
    }

    return NextResponse.json(
      { error: "Acción no válida" },
      { status: 400 }
    )
  } catch (error) {
    console.error("Error actualizando puntos:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
