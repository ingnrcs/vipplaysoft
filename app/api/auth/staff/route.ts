import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// Login para staff (admin panel)
export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { error: "Usuario y password son requeridos" },
        { status: 400 }
      )
    }

    const staff = await prisma.staff.findUnique({
      where: { username },
    })

    if (!staff || staff.password !== password) {
      return NextResponse.json(
        { error: "Credenciales inválidas" },
        { status: 401 }
      )
    }

    if (!staff.isActive) {
      return NextResponse.json(
        { error: "Usuario desactivado" },
        { status: 403 }
      )
    }

    const { password: _, ...staffWithoutPassword } = staff

    return NextResponse.json({
      success: true,
      user: {
        username: staff.username,
        role: staff.role.toLowerCase(),
        location: staff.location,
      },
    })
  } catch (error) {
    console.error("Error en login staff:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
