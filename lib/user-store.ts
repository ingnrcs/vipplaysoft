"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  points: number
  orderHistory: Order[]
  preferences: {
    favoriteItems: string[]
    dietaryRestrictions: string[]
  }
  createdAt: string
}

export interface Order {
  id: string
  date: string
  items: { id: string; name: string; quantity: number; price: string }[]
  total: number
  location: string
  pointsEarned: number
}

interface UserStore {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string, phone: string) => Promise<boolean>
  logout: () => void
  addPoints: (points: number) => Promise<void>
  redeemPoints: (points: number) => Promise<boolean>
  addOrder: (order: Omit<Order, "id" | "pointsEarned">) => void
  addFavoriteItem: (itemId: string) => Promise<void>
  removeFavoriteItem: (itemId: string) => Promise<void>
  refreshUser: () => Promise<void>
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          })

          const data = await response.json()

          if (!response.ok) {
            set({ isLoading: false })
            return false
          }

          // Obtener perfil completo
          const profileResponse = await fetch(`/api/user/profile?userId=${data.user.id}`)
          const profile = await profileResponse.json()

          const user: User = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone || "",
            points: data.user.points || 0,
            orderHistory: profile.orders?.map((o: any) => ({
              id: o.id,
              date: o.createdAt,
              items: o.items.map((i: any) => ({
                id: i.productId,
                name: i.product?.name || "",
                quantity: i.quantity,
                price: String(i.price),
              })),
              total: Number(o.total),
              location: "VIP Play",
              pointsEarned: o.pointsEarned,
            })) || [],
            preferences: {
              favoriteItems: profile.favoriteItems?.map((f: any) => f.productId) || [],
              dietaryRestrictions: data.user.dietaryRestrictions ? JSON.parse(data.user.dietaryRestrictions) : [],
            },
            createdAt: data.user.createdAt,
          }

          set({ user, isAuthenticated: true, isLoading: false })
          return true
        } catch (error) {
          console.error("Error en login:", error)
          set({ isLoading: false })
          return false
        }
      },

      register: async (name, email, password, phone) => {
        set({ isLoading: true })
        try {
          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, phone }),
          })

          const data = await response.json()

          if (!response.ok) {
            set({ isLoading: false })
            return false
          }

          const user: User = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone || "",
            points: 0,
            orderHistory: [],
            preferences: {
              favoriteItems: [],
              dietaryRestrictions: [],
            },
            createdAt: data.user.createdAt,
          }

          set({ user, isAuthenticated: true, isLoading: false })
          return true
        } catch (error) {
          console.error("Error en registro:", error)
          set({ isLoading: false })
          return false
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
      },

      addPoints: async (points) => {
        const user = get().user
        if (!user) return

        try {
          const response = await fetch("/api/user/points", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id, points, action: "add" }),
          })

          if (response.ok) {
            const data = await response.json()
            set({ user: { ...user, points: data.points } })
          }
        } catch (error) {
          console.error("Error agregando puntos:", error)
        }
      },

      redeemPoints: async (points) => {
        const user = get().user
        if (!user || user.points < points) return false

        try {
          const response = await fetch("/api/user/points", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id, points, action: "redeem" }),
          })

          if (response.ok) {
            const data = await response.json()
            set({ user: { ...user, points: data.points } })
            return true
          }
          return false
        } catch (error) {
          console.error("Error canjeando puntos:", error)
          return false
        }
      },

      addOrder: (order) => {
        const user = get().user
        if (user) {
          const pointsEarned = Math.floor(order.total)
          const newOrder: Order = {
            ...order,
            id: Date.now().toString(),
            pointsEarned,
          }
          set({
            user: {
              ...user,
              orderHistory: [newOrder, ...user.orderHistory],
              points: user.points + pointsEarned,
            },
          })
        }
      },

      addFavoriteItem: async (itemId) => {
        const user = get().user
        if (!user) return

        try {
          const response = await fetch("/api/user/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id, productId: itemId }),
          })

          if (response.ok) {
            set({
              user: {
                ...user,
                preferences: {
                  ...user.preferences,
                  favoriteItems: [...user.preferences.favoriteItems, itemId],
                },
              },
            })
          }
        } catch (error) {
          console.error("Error agregando favorito:", error)
        }
      },

      removeFavoriteItem: async (itemId) => {
        const user = get().user
        if (!user) return

        try {
          const response = await fetch(`/api/user/favorites?userId=${user.id}&productId=${itemId}`, {
            method: "DELETE",
          })

          if (response.ok) {
            set({
              user: {
                ...user,
                preferences: {
                  ...user.preferences,
                  favoriteItems: user.preferences.favoriteItems.filter((id) => id !== itemId),
                },
              },
            })
          }
        } catch (error) {
          console.error("Error eliminando favorito:", error)
        }
      },

      refreshUser: async () => {
        const user = get().user
        if (!user) return

        try {
          const response = await fetch(`/api/user/profile?userId=${user.id}`)
          if (response.ok) {
            const profile = await response.json()
            set({
              user: {
                ...user,
                points: profile.points,
                orderHistory: profile.orders?.map((o: any) => ({
                  id: o.id,
                  date: o.createdAt,
                  items: o.items.map((i: any) => ({
                    id: i.productId,
                    name: i.product?.name || "",
                    quantity: i.quantity,
                    price: String(i.price),
                  })),
                  total: Number(o.total),
                  location: "VIP Play",
                  pointsEarned: o.pointsEarned,
                })) || [],
                preferences: {
                  ...user.preferences,
                  favoriteItems: profile.favoriteItems?.map((f: any) => f.productId) || [],
                },
              },
            })
          }
        } catch (error) {
          console.error("Error refrescando usuario:", error)
        }
      },
    }),
    {
      name: "user-storage",
    },
  ),
)
