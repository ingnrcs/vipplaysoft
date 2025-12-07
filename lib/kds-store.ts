import { create } from "zustand"

export type OrderStatus = "new" | "preparing" | "ready" | "delivered"

export interface KDSOrderItem {
  name: string
  quantity: number
  notes?: string
}

export interface KDSOrder {
  id: string
  orderNumber: number
  tableNumber?: string
  items: KDSOrderItem[]
  status: OrderStatus
  location: string
  createdAt: string
  startedAt?: string
  readyAt?: string
  estimatedTime: number
}

interface KDSStore {
  orders: KDSOrder[]
  isLoading: boolean
  fetchOrders: (locationId?: string) => Promise<void>
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>
  getOrdersByLocation: (location: string) => KDSOrder[]
  getOrdersByStatus: (status: OrderStatus) => KDSOrder[]
}

export const useKDSStore = create<KDSStore>((set, get) => ({
  orders: [],
  isLoading: false,

  fetchOrders: async (locationId) => {
    set({ isLoading: true })
    try {
      const params = new URLSearchParams()
      if (locationId) params.append("locationId", locationId)

      const response = await fetch(`/api/kds/orders?${params}`)
      if (response.ok) {
        const data = await response.json()
        const orders = data.map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          tableNumber: o.tableNumber || o.posOrder?.table?.number,
          items: o.items.map((i: any) => ({
            name: i.name || i.product?.name || "Producto",
            quantity: i.quantity,
            notes: i.notes,
          })),
          status: o.status.toLowerCase() as OrderStatus,
          location: o.location?.name || "Local",
          createdAt: o.createdAt,
          startedAt: o.startedAt,
          readyAt: o.readyAt,
          estimatedTime: o.estimatedTime || 15,
        }))
        set({ orders, isLoading: false })
      }
    } catch (error) {
      console.error("Error obteniendo órdenes KDS:", error)
      set({ isLoading: false })
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      const response = await fetch(`/api/kds/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        const data = await response.json()
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== id) return order
            return {
              ...order,
              status: data.status.toLowerCase() as OrderStatus,
              startedAt: data.startedAt,
              readyAt: data.readyAt,
            }
          }),
        }))
      }
    } catch (error) {
      console.error("Error actualizando orden KDS:", error)
    }
  },

  getOrdersByLocation: (location) => {
    return get().orders.filter(
      (order) => order.location === location && order.status !== "delivered"
    )
  },

  getOrdersByStatus: (status) => {
    return get().orders.filter((order) => order.status === status)
  },
}))
