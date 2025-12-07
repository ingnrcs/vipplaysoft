"use client"

import { ProductCard } from "@/components/product-card"
import { useUserStore } from "@/lib/user-store"
import { getChefSuggestions, type Product } from "@/lib/recommendations"
import { ChefHat, Sparkles } from "lucide-react"

interface ChefSuggestionsProps {
  allProducts: Product[]
}

export function ChefSuggestions({ allProducts }: ChefSuggestionsProps) {
  const { user, isAuthenticated } = useUserStore()
  const suggestions = getChefSuggestions(user, allProducts)

  if (suggestions.length === 0) return null

  return (
    <section className="py-16 px-4 bg-accent/30">
      <div className="container mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cta text-cta-foreground mb-4">
            <ChefHat className="h-8 w-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-3 text-primary">
            {isAuthenticated && user ? "Recomendaciones Personalizadas" : "Sugerencias del Chef"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {isAuthenticated && user
              ? "Basado en tus preferencias y pedidos anteriores"
              : "Los platos más populares seleccionados por nuestro chef"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {suggestions.map((product) => (
            <div key={product.id} className="relative">
              {product.isChefChoice && (
                <div className="absolute top-2 right-2 z-10 bg-cta text-cta-foreground px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Elección del Chef
                </div>
              )}
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
