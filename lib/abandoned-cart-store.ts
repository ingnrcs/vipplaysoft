"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface AbandonedCart {
  id: string
  items: any[]
  total: number
  phone: string
  email: string
  createdAt: string
  reminderSent: boolean
  lastActivity: string
}

interface AbandonedCartStore {
  abandonedCarts: AbandonedCart[]
  trackCartActivity: (phone: string, email: string, items: any[], total: number) => void
  checkAndSendReminders: () => void
  markReminderSent: (cartId: string) => void
}

export const useAbandonedCartStore = create<AbandonedCartStore>()(
  persist(
    (set, get) => ({
      abandonedCarts: [],

      trackCartActivity: (phone, email, items, total) => {
        const now = new Date().toISOString()
        const carts = get().abandonedCarts
        const existingCartIndex = carts.findIndex((cart) => cart.phone === phone || cart.email === email)

        if (existingCartIndex >= 0) {
          // Update existing cart
          const updatedCarts = [...carts]
          updatedCarts[existingCartIndex] = {
            ...updatedCarts[existingCartIndex],
            items,
            total,
            lastActivity: now,
            reminderSent: false,
          }
          set({ abandonedCarts: updatedCarts })
        } else {
          // Create new abandoned cart entry
          const newCart: AbandonedCart = {
            id: `cart_${Date.now()}`,
            items,
            total,
            phone,
            email,
            createdAt: now,
            lastActivity: now,
            reminderSent: false,
          }
          set({ abandonedCarts: [...carts, newCart] })
        }
      },

      checkAndSendReminders: () => {
        const now = Date.now()
        const thirtyMinutes = 30 * 60 * 1000 // 30 minutes in milliseconds

        get().abandonedCarts.forEach((cart) => {
          const lastActivity = new Date(cart.lastActivity).getTime()
          const timeSinceActivity = now - lastActivity

          // If cart is older than 30 minutes and no reminder sent
          if (timeSinceActivity > thirtyMinutes && !cart.reminderSent && cart.items.length > 0) {
            // Send WhatsApp reminder
            sendWhatsAppReminder(cart)
            get().markReminderSent(cart.id)
          }
        })
      },

      markReminderSent: (cartId) => {
        set((state) => ({
          abandonedCarts: state.abandonedCarts.map((cart) =>
            cart.id === cartId ? { ...cart, reminderSent: true } : cart,
          ),
        }))
      },
    }),
    {
      name: "abandoned-cart-storage",
    },
  ),
)

async function sendWhatsAppReminder(cart: AbandonedCart) {
  console.log("[v0] Sending WhatsApp reminder to:", cart.phone)

  const message = `Hola! Notamos que dejaste productos en tu carrito:\n\n${cart.items
    .map((item) => `- ${item.name} (${item.quantity}x)`)
    .join("\n")}\n\nTotal: ${cart.total.toFixed(2)}€\n\nCompleta tu pedido ahora: ${window.location.origin}/carrito`

  // In production, this would call the WhatsApp Business API
  // For now, we'll simulate the call
  try {
    // Simulate API call
    await fetch("/api/send-whatsapp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone: cart.phone,
        message,
        cartId: cart.id,
      }),
    })

    console.log("[v0] WhatsApp reminder sent successfully")
  } catch (error) {
    console.error("[v0] Failed to send WhatsApp reminder:", error)
  }
}
