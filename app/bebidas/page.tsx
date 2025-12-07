"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Wine, Coffee, Droplets } from "lucide-react"

interface Product {
  id: string
  name: string
  description: string
  price: string
  image: string
  categoryId: string
}

interface Category {
  id: string
  name: string
  slug: string
}

export default function BebidasPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Slugs de las categorías de bebidas
  const drinkCategorySlugs = ["bebidas-no-alcoholicas", "bebidas-alcoholicas", "cafeteria"]

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
        ])

        if (productsRes.ok && categoriesRes.ok) {
          const allProducts = await productsRes.json()
          const allCategories = await categoriesRes.json()

          // Filtrar solo categorías de bebidas
          const drinkCategories = allCategories.filter((c: Category) =>
            drinkCategorySlugs.includes(c.slug)
          )

          // Filtrar productos de esas categorías
          const drinkCategoryIds = drinkCategories.map((c: Category) => c.id)
          const drinkProducts = allProducts
            .filter((p: any) => p.isAvailable && drinkCategoryIds.includes(p.categoryId))
            .map((p: any) => ({
              id: p.id,
              name: p.name,
              description: p.description || "",
              price: p.price.toString(),
              image: p.image || "/placeholder.svg",
              categoryId: p.categoryId,
            }))

          setCategories(drinkCategories)
          setProducts(drinkProducts)
        }
      } catch (error) {
        console.error("Error loading drinks:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  const getProductsByCategory = (categoryId: string) => {
    return products.filter((p) => p.categoryId === categoryId)
  }

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case "bebidas-no-alcoholicas":
        return <Droplets className="h-4 w-4 mr-1" />
      case "bebidas-alcoholicas":
        return <Wine className="h-4 w-4 mr-1" />
      case "cafeteria":
        return <Coffee className="h-4 w-4 mr-1" />
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary text-balance">
              Bebidas
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Refrescos, cócteles artesanales, vinos selectos y café de especialidad
            </p>
          </div>

          {categories.length > 0 ? (
            <Tabs defaultValue={categories[0]?.id} className="w-full">
              <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-8">
                {categories.map((category) => (
                  <TabsTrigger key={category.id} value={category.id} className="flex items-center">
                    {getCategoryIcon(category.slug)}
                    <span className="hidden sm:inline">{category.name}</span>
                    <span className="sm:hidden">
                      {category.slug === "bebidas-no-alcoholicas" ? "Sin Alcohol" :
                       category.slug === "bebidas-alcoholicas" ? "Con Alcohol" : "Café"}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {categories.map((category) => (
                <TabsContent key={category.id} value={category.id} className="mt-8">
                  {getProductsByCategory(category.id).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {getProductsByCategory(category.id).map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No hay productos disponibles en esta categoría
                    </p>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No hay bebidas disponibles en este momento
            </p>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
