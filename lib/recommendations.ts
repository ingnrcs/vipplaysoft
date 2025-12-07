import type { User } from "./user-store"

export interface Product {
  id: string
  name: string
  description: string
  price: string
  image: string
  category?: string
  categoryId?: string
  isChefChoice?: boolean
  isTrending?: boolean
  orderedCount?: number
}

export function getChefSuggestions(user: User | null, allProducts: Product[]): Product[] {
  if (!user || user.orderHistory.length === 0) {
    // Return trending items for new users
    return allProducts.filter((p) => p.isTrending).slice(0, 4)
  }

  // Get user's previously ordered item IDs
  const orderedItemIds = new Set(user.orderHistory.flatMap((order) => order.items.map((item) => item.id)))

  // Get user's favorite items
  const favoriteIds = new Set(user.preferences.favoriteItems)

  // Score products based on relevance
  const scoredProducts = allProducts.map((product) => {
    let score = 0

    // Already ordered items get lower priority (but not excluded)
    if (orderedItemIds.has(product.id)) {
      score += 1
    }

    // Favorites get high priority
    if (favoriteIds.has(product.id)) {
      score += 5
    }

    // Chef's choice gets bonus
    if (product.isChefChoice) {
      score += 3
    }

    // Trending items get bonus
    if (product.isTrending) {
      score += 2
    }

    // Same category as previously ordered items
    const orderedCategories = user.orderHistory
      .flatMap((order) =>
        order.items.map((item) => {
          const foundProduct = allProducts.find((p) => p.id === item.id)
          return foundProduct?.category
        }),
      )
      .filter(Boolean)

    if (orderedCategories.includes(product.category)) {
      score += 2
    }

    // Never ordered items get a small bonus for variety
    if (!orderedItemIds.has(product.id)) {
      score += 1.5
    }

    return { ...product, score }
  })

  // Sort by score and return top 4
  return scoredProducts.sort((a, b) => b.score - a.score).slice(0, 4)
}

export function getPopularToday(allProducts: Product[]): Product[] {
  // Simulate popular items based on order count
  return allProducts.sort((a, b) => (b.orderedCount || 0) - (a.orderedCount || 0)).slice(0, 6)
}
