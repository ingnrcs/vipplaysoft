"use client"

import { create } from "zustand"

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: {
    id: string
    name: string
    slug: string
  }
  type: "FOOD" | "DRINK" | "COCKTAIL" | "DESSERT"
  isAvailable: boolean
  isFeatured: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  sortOrder: number
  _count?: {
    products: number
  }
}

interface ProductsStore {
  products: Product[]
  categories: Category[]
  isLoading: boolean
  fetchProducts: (filters?: { category?: string; type?: string; featured?: boolean }) => Promise<void>
  fetchCategories: () => Promise<void>
  getProductsByCategory: (categorySlug: string) => Product[]
  getFeaturedProducts: () => Product[]
}

export const useProductsStore = create<ProductsStore>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,

  fetchProducts: async (filters) => {
    set({ isLoading: true })
    try {
      const params = new URLSearchParams()
      if (filters?.category) params.append("category", filters.category)
      if (filters?.type) params.append("type", filters.type)
      if (filters?.featured) params.append("featured", "true")

      const response = await fetch(`/api/products?${params}`)
      if (response.ok) {
        const data = await response.json()
        const products = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description || "",
          price: Number(p.price),
          image: p.image || "/placeholder.jpg",
          category: p.category,
          type: p.type,
          isAvailable: p.isAvailable,
          isFeatured: p.isFeatured,
        }))
        set({ products, isLoading: false })
      }
    } catch (error) {
      console.error("Error obteniendo productos:", error)
      set({ isLoading: false })
    }
  },

  fetchCategories: async () => {
    try {
      const response = await fetch("/api/categories")
      if (response.ok) {
        const data = await response.json()
        set({ categories: data })
      }
    } catch (error) {
      console.error("Error obteniendo categorías:", error)
    }
  },

  getProductsByCategory: (categorySlug) => {
    return get().products.filter((p) => p.category.slug === categorySlug)
  },

  getFeaturedProducts: () => {
    return get().products.filter((p) => p.isFeatured)
  },
}))
