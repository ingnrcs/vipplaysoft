import { create } from "zustand"

export interface POSItem {
  id: string
  name: string
  price: number
  category: "food" | "drink" | "cocktail" | "dessert"
  quantity: number
}

export interface POSOrder {
  id: string
  items: POSItem[]
  subtotal: number
  tax: number
  tip: number
  total: number
  paymentMethod: "cash" | "card" | "transfer"
  tableNumber?: string
  location: string
  status: "pending" | "paid" | "cancelled"
  createdAt: string
  paidAt?: string
}

interface POSStore {
  currentOrder: POSItem[]
  orders: POSOrder[]
  addItem: (item: Omit<POSItem, "quantity">) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearOrder: () => void
  completeOrder: (location: string, paymentMethod: POSOrder["paymentMethod"], tip: number, tableNumber?: string) => void
  getOrderTotal: () => number
}

export const usePOSStore = create<POSStore>((set, get) => ({
  currentOrder: [],
  orders: [],

  addItem: (item) =>
    set((state) => {
      const existingItem = state.currentOrder.find((i) => i.id === item.id)
      if (existingItem) {
        return {
          currentOrder: state.currentOrder.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)),
        }
      }
      return {
        currentOrder: [...state.currentOrder, { ...item, quantity: 1 }],
      }
    }),

  removeItem: (id) =>
    set((state) => ({
      currentOrder: state.currentOrder.filter((i) => i.id !== id),
    })),

  updateQuantity: (id, quantity) =>
    set((state) => ({
      currentOrder:
        quantity <= 0
          ? state.currentOrder.filter((i) => i.id !== id)
          : state.currentOrder.map((i) => (i.id === id ? { ...i, quantity } : i)),
    })),

  clearOrder: () => set({ currentOrder: [] }),

  completeOrder: (location, paymentMethod, tip, tableNumber) =>
    set((state) => {
      const subtotal = state.currentOrder.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const tax = subtotal * 0.1 // 10% tax
      const total = subtotal + tax + tip

      const newOrder: POSOrder = {
        id: Math.random().toString(36).substring(7),
        items: [...state.currentOrder],
        subtotal,
        tax,
        tip,
        total,
        paymentMethod,
        tableNumber,
        location,
        status: "paid",
        createdAt: new Date().toISOString(),
        paidAt: new Date().toISOString(),
      }

      return {
        currentOrder: [],
        orders: [...state.orders, newOrder],
      }
    }),

  getOrderTotal: () => {
    const state = get()
    return state.currentOrder.reduce((sum, item) => sum + item.price * item.quantity, 0)
  },
}))
