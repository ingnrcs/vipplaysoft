"use client"

import { useEffect } from "react"
import { useCartStore } from "@/lib/cart-store"
import { useAbandonedCartStore } from "@/lib/abandoned-cart-store"
import { useUserStore } from "@/lib/user-store"

export function CartReminderTracker() {
  const { items, getTotalPrice } = useCartStore()
  const { user } = useUserStore()
  const { trackCartActivity, checkAndSendReminders } = useAbandonedCartStore()

  useEffect(() => {
    // Track cart activity whenever items change
    if (items.length > 0 && user) {
      const total = getTotalPrice()
      trackCartActivity(user.phone, user.email, items, total)
    }

    // Check for abandoned carts every 5 minutes
    const interval = setInterval(
      () => {
        checkAndSendReminders()
      },
      5 * 60 * 1000,
    ) // 5 minutes

    return () => clearInterval(interval)
  }, [items, user, getTotalPrice, trackCartActivity, checkAndSendReminders])

  return null // This is a tracking component with no UI
}
