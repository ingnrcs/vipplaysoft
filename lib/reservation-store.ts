import { create } from "zustand"

export type ReservationPurpose = "regular" | "birthday" | "business" | "other"

export interface Reservation {
  id: string
  name: string
  email: string
  phone: string
  date: string
  time: string
  guests: number
  location: string
  purpose: ReservationPurpose
  notes?: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  createdAt: string
}

interface ReservationStore {
  reservations: Reservation[]
  isLoading: boolean
  fetchReservations: (filters?: { locationId?: string; date?: string }) => Promise<void>
  addReservation: (reservation: Omit<Reservation, "id" | "status" | "createdAt">) => Promise<Reservation | null>
  updateReservationStatus: (id: string, status: Reservation["status"]) => Promise<void>
  getReservationsByLocation: (location: string) => Reservation[]
  getReservationsByDate: (date: string) => Reservation[]
}

export const useReservationStore = create<ReservationStore>((set, get) => ({
  reservations: [],
  isLoading: false,

  fetchReservations: async (filters) => {
    set({ isLoading: true })
    try {
      const params = new URLSearchParams()
      if (filters?.locationId) params.append("locationId", filters.locationId)
      if (filters?.date) params.append("date", filters.date)

      const response = await fetch(`/api/reservations?${params}`)
      if (response.ok) {
        const data = await response.json()
        const reservations = data.map((r: any) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          phone: r.phone,
          date: r.date.split("T")[0],
          time: r.time,
          guests: r.guests,
          location: r.location?.name || r.locationId,
          purpose: r.purpose.toLowerCase(),
          notes: r.notes,
          status: r.status.toLowerCase(),
          createdAt: r.createdAt,
        }))
        set({ reservations, isLoading: false })
      }
    } catch (error) {
      console.error("Error obteniendo reservas:", error)
      set({ isLoading: false })
    }
  },

  addReservation: async (reservation) => {
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservation),
      })

      if (response.ok) {
        const data = await response.json()
        const newReservation: Reservation = {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          date: data.date.split("T")[0],
          time: data.time,
          guests: data.guests,
          location: data.location?.name || reservation.location,
          purpose: data.purpose.toLowerCase(),
          notes: data.notes,
          status: data.status.toLowerCase(),
          createdAt: data.createdAt,
        }

        set((state) => ({
          reservations: [...state.reservations, newReservation],
        }))
        return newReservation
      }
      return null
    } catch (error) {
      console.error("Error creando reserva:", error)
      return null
    }
  },

  updateReservationStatus: async (id, status) => {
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        set((state) => ({
          reservations: state.reservations.map((res) =>
            res.id === id ? { ...res, status } : res
          ),
        }))
      }
    } catch (error) {
      console.error("Error actualizando reserva:", error)
    }
  },

  getReservationsByLocation: (location) => {
    return get().reservations.filter((res) => res.location === location)
  },

  getReservationsByDate: (date) => {
    return get().reservations.filter((res) => res.date === date)
  },
}))
