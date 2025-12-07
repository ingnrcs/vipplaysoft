import { PrismaClient } from "@prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import "dotenv/config"

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("🌱 Seeding database...")

  // Crear locales
  const locations = await Promise.all([
    prisma.location.upsert({
      where: { slug: "la-playa" },
      update: {},
      create: {
        name: "La Playa",
        slug: "la-playa",
        description: "Ambiente tropical con vista al mar",
        address: "Av. del Mar, 123",
        phone: "+34 612 345 678",
        image: "/tropical-restaurant-terrace.jpg",
      },
    }),
    prisma.location.upsert({
      where: { slug: "sport-bar" },
      update: {},
      create: {
        name: "Sport Bar",
        slug: "sport-bar",
        description: "El mejor lugar para ver deportes",
        address: "Calle Principal, 45",
        phone: "+34 623 456 789",
        image: "/bar-seating-area.jpg",
      },
    }),
    prisma.location.upsert({
      where: { slug: "salon-eventos" },
      update: {},
      create: {
        name: "Salón de Eventos",
        slug: "salon-eventos",
        description: "Espacio elegante para eventos corporativos",
        address: "Plaza Mayor, 10",
        phone: "+34 634 567 890",
        image: "/luxury-event-venue.jpg",
      },
    }),
  ])

  console.log(`✅ Created ${locations.length} locations`)

  // Crear mesas para cada local
  for (const location of locations) {
    const tableCount = location.slug === "salon-eventos" ? 15 : 10
    for (let i = 1; i <= tableCount; i++) {
      await prisma.table.upsert({
        where: {
          locationId_number: {
            locationId: location.id,
            number: `Mesa ${i}`,
          },
        },
        update: {},
        create: {
          number: `Mesa ${i}`,
          capacity: i <= 4 ? 2 : i <= 8 ? 4 : 6,
          locationId: location.id,
        },
      })
    }
  }

  console.log("✅ Created tables for all locations")

  // Crear categorías
  const categories = await Promise.all([
    // Categorías de comida
    prisma.category.upsert({
      where: { slug: "entrantes" },
      update: {},
      create: { name: "Entrantes", slug: "entrantes", sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: "principales" },
      update: {},
      create: { name: "Principales", slug: "principales", sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: "postres" },
      update: {},
      create: { name: "Postres", slug: "postres", sortOrder: 3 },
    }),
    // Categorías de bebidas
    prisma.category.upsert({
      where: { slug: "bebidas-no-alcoholicas" },
      update: {},
      create: { name: "Bebidas Sin Alcohol", slug: "bebidas-no-alcoholicas", sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: "bebidas-alcoholicas" },
      update: {},
      create: { name: "Bebidas Alcohólicas", slug: "bebidas-alcoholicas", sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { slug: "cafeteria" },
      update: {},
      create: { name: "Cafetería", slug: "cafeteria", sortOrder: 6 },
    }),
  ])

  console.log(`✅ Created ${categories.length} categories`)

  // Crear productos
  const products = [
    // Entrantes
    { name: "Croquetas de Jamón", price: 12.50, category: "entrantes", type: "FOOD", image: "/placeholder.jpg", isFeatured: true },
    { name: "Carpaccio de Ternera", price: 16.00, category: "entrantes", type: "FOOD", image: "/beef-carpaccio.png" },
    { name: "Tabla de Quesos", price: 18.00, category: "entrantes", type: "FOOD", image: "/placeholder.jpg" },

    // Principales
    { name: "Solomillo de Ternera", price: 28.00, category: "principales", type: "FOOD", image: "/grilled-filet-mignon.png", isFeatured: true },
    { name: "Paella Valenciana", price: 22.00, category: "principales", type: "FOOD", image: "/valencian-paella.jpg" },
    { name: "Salmón a la Parrilla", price: 24.00, category: "principales", type: "FOOD", image: "/placeholder.jpg" },
    { name: "Risotto de Hongos", price: 19.00, category: "principales", type: "FOOD", image: "/placeholder.jpg" },
    { name: "Pasta Carbonara", price: 16.00, category: "principales", type: "FOOD", image: "/placeholder.jpg" },

    // Postres
    { name: "Tiramisú Clásico", price: 8.00, category: "postres", type: "DESSERT", image: "/classic-tiramisu.png", isFeatured: true },
    { name: "Flan Casero", price: 6.00, category: "postres", type: "DESSERT", image: "/homemade-flan.jpg" },
    { name: "Cheesecake de Frutos Rojos", price: 9.00, category: "postres", type: "DESSERT", image: "/berry-cheesecake.jpg" },

    // Bebidas Sin Alcohol
    { name: "Agua Mineral", price: 2.50, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Agua con Gas", price: 2.50, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Coca-Cola", price: 3.00, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Fanta Naranja", price: 3.00, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Sprite", price: 3.00, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Zumo de Naranja Natural", price: 4.50, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg", isFeatured: true },
    { name: "Zumo de Piña", price: 4.00, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Limonada Casera", price: 4.00, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Té Helado", price: 3.50, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Smoothie de Frutas", price: 5.50, category: "bebidas-no-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },

    // Bebidas Alcohólicas
    { name: "Mojito Clásico", price: 10.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/mojito-cocktail-with-mint-leaves-and-lime.jpg", isFeatured: true },
    { name: "Old Fashioned", price: 12.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/old-fashioned-whiskey-cocktail-with-orange-peel.jpg", isFeatured: true },
    { name: "Margarita Premium", price: 11.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/placeholder.jpg" },
    { name: "Piña Colada", price: 10.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/placeholder.jpg" },
    { name: "Daiquiri de Fresa", price: 10.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/placeholder.jpg" },
    { name: "Negroni", price: 11.00, category: "bebidas-alcoholicas", type: "COCKTAIL", image: "/placeholder.jpg" },
    { name: "Cerveza Artesanal", price: 5.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Cerveza Nacional", price: 4.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Vino Tinto Copa", price: 6.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/wine-bottles-and-glasses-in-sophisticated-bar-sett.jpg" },
    { name: "Vino Blanco Copa", price: 6.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Sangría Jarra", price: 18.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Whisky J&B", price: 8.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Whisky Jack Daniels", price: 10.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Ron Barceló", price: 7.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Vodka Absolut", price: 8.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Gin Bombay", price: 9.00, category: "bebidas-alcoholicas", type: "DRINK", image: "/placeholder.jpg" },

    // Cafetería
    { name: "Café Espresso", price: 2.00, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Café Americano", price: 2.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Café con Leche", price: 2.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Capuccino", price: 3.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg", isFeatured: true },
    { name: "Latte", price: 3.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Café Mocha", price: 4.00, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Chocolate Caliente", price: 3.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Té Verde", price: 2.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Té Negro", price: 2.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Infusión Manzanilla", price: 2.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
    { name: "Café Frappé", price: 4.50, category: "cafeteria", type: "DRINK", image: "/placeholder.jpg" },
  ]

  for (const product of products) {
    const category = categories.find((c) => c.slug === product.category)
    if (category) {
      await prisma.product.upsert({
        where: {
          id: `${product.category}-${product.name.toLowerCase().replace(/\s+/g, "-")}`,
        },
        update: {},
        create: {
          id: `${product.category}-${product.name.toLowerCase().replace(/\s+/g, "-")}`,
          name: product.name,
          description: `Delicioso ${product.name.toLowerCase()}`,
          price: product.price,
          categoryId: category.id,
          type: product.type as "FOOD" | "DRINK" | "COCKTAIL" | "DESSERT",
          image: product.image,
          isFeatured: product.isFeatured || false,
        },
      })
    }
  }

  console.log(`✅ Created ${products.length} products`)

  // Crear staff
  const staff = await Promise.all([
    prisma.staff.upsert({
      where: { username: "admin" },
      update: {},
      create: {
        username: "admin",
        password: "admin123", // En producción, usar bcrypt
        role: "ADMIN",
      },
    }),
    prisma.staff.upsert({
      where: { username: "gerente" },
      update: {},
      create: {
        username: "gerente",
        password: "ger123",
        role: "MANAGER",
      },
    }),
    prisma.staff.upsert({
      where: { username: "empleado" },
      update: {},
      create: {
        username: "empleado",
        password: "emp123",
        role: "EMPLOYEE",
        location: "La Playa",
      },
    }),
  ])

  console.log(`✅ Created ${staff.length} staff members`)

  // Crear usuario demo
  await prisma.user.upsert({
    where: { email: "demo@vipplay.com" },
    update: {},
    create: {
      email: "demo@vipplay.com",
      password: "demo123", // En producción, usar bcrypt
      name: "Usuario Demo",
      phone: "+34 600 000 000",
      points: 150,
    },
  })

  console.log("✅ Created demo user")

  console.log("🎉 Seeding completed!")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
