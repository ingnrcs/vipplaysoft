import { create } from "zustand"
import { persist } from "zustand/middleware"

export type UserRole = "admin" | "employee" | "manager"

export interface User {
  username: string
  role: UserRole
  location?: string
}

interface AuthStore {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (username, password) => {
        set({ isLoading: true })
        try {
          const response = await fetch("/api/auth/staff", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
          })

          const data = await response.json()

          if (!response.ok) {
            set({ isLoading: false })
            return false
          }

          set({
            user: {
              username: data.user.username,
              role: data.user.role as UserRole,
              location: data.user.location,
            },
            isAuthenticated: true,
            isLoading: false,
          })
          return true
        } catch (error) {
          console.error("Error en login:", error)
          set({ isLoading: false })
          return false
        }
      },

      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "auth-storage",
    },
  ),
)
