"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, Heart } from "lucide-react"
import { useCartStore } from "@/lib/cart-store"
import { useUserStore } from "@/lib/user-store"
import { toast } from "@/hooks/use-toast"
import { useState } from "react"

interface Product {
  id: string
  name: string
  description: string
  price: string
  image: string
  isChefChoice?: boolean
  isTrending?: boolean
}

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const { user, isAuthenticated, addFavoriteItem } = useUserStore()
  const [isFavorite, setIsFavorite] = useState(user?.preferences.favoriteItems.includes(product.id.toString()) || false)

  const handleAddToCart = () => {
    addItem(product)
    toast({
      title: "Añadido al carrito",
      description: `${product.name} se ha añadido al carrito`,
    })
  }

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Debes iniciar sesión para guardar favoritos",
        variant: "destructive",
      })
      return
    }

    addFavoriteItem(product.id.toString())
    setIsFavorite(!isFavorite)
    toast({
      title: isFavorite ? "Eliminado de favoritos" : "Añadido a favoritos",
      description: `${product.name} ${isFavorite ? "se eliminó de" : "se añadió a"} tus favoritos`,
    })
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow relative">
      {isAuthenticated && (
        <button
          onClick={handleToggleFavorite}
          className="absolute top-2 left-2 z-10 bg-background/80 backdrop-blur-sm p-2 rounded-full hover:bg-background transition-colors"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-accent text-accent" : "text-muted-foreground"}`} />
        </button>
      )}

      <div className="flex gap-4 p-4">
        <div className="flex-shrink-0">
          <img
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            className="w-32 h-32 object-cover rounded-md"
          />
        </div>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1 text-primary">{product.name}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{product.description}</p>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-2xl font-bold text-primary">{product.price}€</span>
            <Button size="sm" className="bg-cta hover:bg-cta/90 text-cta-foreground" onClick={handleAddToCart}>
              <Plus className="h-4 w-4 mr-1" />
              Añadir
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
