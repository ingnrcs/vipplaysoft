import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

// GET /api/products - Listar productos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const categoryId = searchParams.get("categoryId")
    const type = searchParams.get("type")
    const featured = searchParams.get("featured")

    const where: any = {
      isAvailable: true,
    }

    if (categoryId) {
      where.categoryId = categoryId
    } else if (category) {
      where.category = { slug: category }
    }

    if (type) {
      where.type = type.toUpperCase()
    }

    if (featured === "true") {
      where.isFeatured = true
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        name: "asc",
      },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error("Error obteniendo productos:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// POST /api/products - Crear producto (admin)
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        image: data.image,
        categoryId: data.categoryId,
        type: data.type || "FOOD",
        isAvailable: data.isAvailable ?? true,
        isFeatured: data.isFeatured ?? false,
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error("Error creando producto:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
