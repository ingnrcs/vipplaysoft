"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ReservationCalendar } from "@/components/reservation-calendar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useReservationStore } from "@/lib/reservation-store"
import { Calendar, Users, MapPin, Clock } from "lucide-react"

const locations = [
  { id: "La Playa", name: "La Playa" },
  { id: "Sport Bar", name: "Sport Bar" },
  { id: "Salón de Eventos", name: "Salón de Eventos" },
]

const purposes = [
  { value: "regular", label: "Mesa Regular" },
  { value: "birthday", label: "Cumpleaños / Celebración" },
  { value: "business", label: "Junta de Negocios" },
  { value: "other", label: "Otro Evento" },
]

const timeSlots = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
]

export default function ReservasPage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    time: "",
    guests: "2",
    location: "",
    purpose: "",
    notes: "",
  })

  const addReservation = useReservationStore((state) => state.addReservation)
  const reservations = useReservationStore((state) => state.reservations)
  const bookedDates = [...new Set(reservations.map((r) => r.date))]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDate) {
      alert("Por favor selecciona una fecha")
      return
    }

    addReservation({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      date: selectedDate,
      time: formData.time,
      guests: Number.parseInt(formData.guests),
      location: formData.location,
      purpose: formData.purpose as any,
      notes: formData.notes,
    })

    alert("¡Reserva confirmada! Te enviaremos un email de confirmación.")

    // Reset form
    setSelectedDate(null)
    setFormData({
      name: "",
      email: "",
      phone: "",
      time: "",
      guests: "2",
      location: "",
      purpose: "",
      notes: "",
    })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Reserva tu Mesa</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Selecciona la fecha perfecta para disfrutar de una experiencia gastronómica única en cualquiera de
              nuestros tres locales
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <ReservationCalendar
                onDateSelect={setSelectedDate}
                selectedDate={selectedDate}
                bookedDates={bookedDates}
              />

              {selectedDate && (
                <Card className="p-6 mt-6 bg-cta/10 border-cta/20">
                  <div className="flex items-center gap-2 text-cta">
                    <Calendar className="h-5 w-5" />
                    <span className="font-semibold">
                      Fecha seleccionada:{" "}
                      {new Date(selectedDate + "T00:00:00").toLocaleDateString("es-ES", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </Card>
              )}
            </div>

            <Card className="p-6 lg:p-8">
              <h2 className="text-2xl font-semibold mb-6 text-primary">Detalles de Reserva</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-primary">
                      Nombre Completo
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="border-primary/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-primary">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="border-primary/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-primary">
                    Teléfono
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className="border-primary/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="time" className="text-primary flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Hora
                    </Label>
                    <Select value={formData.time} onValueChange={(value) => setFormData({ ...formData, time: value })}>
                      <SelectTrigger className="border-primary/20">
                        <SelectValue placeholder="Selecciona hora" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guests" className="text-primary flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Comensales
                    </Label>
                    <Select
                      value={formData.guests}
                      onValueChange={(value) => setFormData({ ...formData, guests: value })}
                    >
                      <SelectTrigger className="border-primary/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} {num === 1 ? "persona" : "personas"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location" className="text-primary flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Local
                  </Label>
                  <Select
                    value={formData.location}
                    onValueChange={(value) => setFormData({ ...formData, location: value })}
                  >
                    <SelectTrigger className="border-primary/20">
                      <SelectValue placeholder="Selecciona un local" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="purpose" className="text-primary">
                    Propósito de la Reserva
                  </Label>
                  <Select
                    value={formData.purpose}
                    onValueChange={(value) => setFormData({ ...formData, purpose: value })}
                  >
                    <SelectTrigger className="border-primary/20">
                      <SelectValue placeholder="Selecciona el propósito" />
                    </SelectTrigger>
                    <SelectContent>
                      {purposes.map((purpose) => (
                        <SelectItem key={purpose.value} value={purpose.value}>
                          {purpose.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-primary">
                    Notas Especiales (Opcional)
                  </Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Alergias, preferencias de mesa, etc."
                    className="border-primary/20 min-h-[100px]"
                  />
                </div>

                <Button type="submit" className="w-full bg-cta hover:bg-cta/90 text-cta-foreground" size="lg">
                  Confirmar Reserva
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
