"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChefSuggestions } from "@/components/chef-suggestions"
import { Loader2 } from "lucide-react"

interface Product {
  id: string
  name: string
  description: string
  price: string
  image: string
  categoryId: string
  category?: {
    id: string
    name: string
    slug: string
  }
  isAvailable: boolean
  isFeatured: boolean
}

interface Category {
  id: string
  name: string
  slug: string
}

export default function MenuPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
        ])

        if (productsRes.ok && categoriesRes.ok) {
          const productsData = await productsRes.json()
          const categoriesData = await categoriesRes.json()

          // Transformar productos para el formato esperado
          const transformedProducts = productsData
            .filter((p: any) => p.isAvailable)
            .map((p: any) => ({
              id: p.id,
              name: p.name,
              description: p.description || "",
              price: p.price.toString(),
              image: p.image || "/placeholder.svg",
              categoryId: p.categoryId,
              category: p.category,
              isAvailable: p.isAvailable,
              isFeatured: p.isFeatured,
              isChefChoice: p.isFeatured,
            }))

          setProducts(transformedProducts)
          setCategories(categoriesData)
        }
      } catch (error) {
        console.error("Error loading menu:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // Agrupar productos por categoría
  const getProductsByCategory = (slug: string) => {
    const category = categories.find((c) => c.slug === slug)
    if (!category) return []
    return products.filter((p) => p.categoryId === category.id)
  }

  const featuredProducts = products.filter((p) => p.isFeatured)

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

      <main className="flex-1">
        {featuredProducts.length > 0 && <ChefSuggestions allProducts={featuredProducts} />}

        <div className="py-12 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary text-balance">Nuestro Menú</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Descubre nuestra selección de platos elaborados con ingredientes frescos de la mejor calidad
              </p>
            </div>

            <Tabs defaultValue={categories[0]?.slug || "entrantes"} className="w-full">
              <TabsList className="grid w-full max-w-lg mx-auto grid-cols-4 mb-8">
                {categories.map((category) => (
                  <TabsTrigger key={category.id} value={category.slug}>
                    {category.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              {categories.map((category) => (
                <TabsContent key={category.id} value={category.slug} className="mt-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {getProductsByCategory(category.slug).map((item) => (
                      <ProductCard key={item.id} product={item} />
                    ))}
                  </div>
                  {getProductsByCategory(category.slug).length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No hay productos disponibles en esta categoría
                    </p>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
