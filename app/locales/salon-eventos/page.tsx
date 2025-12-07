"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useReservationStore } from "@/lib/reservation-store"
import { MapPin, Phone, Clock, Calendar, ChevronLeft, ChevronRight } from "lucide-react"

const menuItems = [
  { name: "Ceviche de Pescado", price: "€16", image: "/fish-ceviche.jpg" },
  { name: "Tacos Gourmet", price: "€18", image: "/gourmet-tacos.jpg" },
  { name: "Paella Valenciana", price: "€28", image: "/valencian-paella.jpg" },
  { name: "Flan Casero", price: "€8", image: "/homemade-flan.jpg" },
]

const galleryImages = [
  { url: "/luxury-corporate-event.jpg", alt: "Evento corporativo de lujo" },
  { url: "/executive-banquet-hall.jpg", alt: "Salón de banquetes ejecutivo" },
  { url: "/elegant-wedding-reception.jpg", alt: "Recepción de boda elegante" },
  { url: "/corporate-gala-dinner.jpg", alt: "Cena de gala corporativa" },
  { url: "/luxury-event-venue.jpg", alt: "Espacio de eventos de lujo" },
]

const purposes = [
  { value: "regular", label: "Mesa Regular" },
  { value: "birthday", label: "Cumpleaños / Celebración" },
  { value: "business", label: "Junta de Negocios" },
  { value: "other", label: "Otro Evento" },
]

const timeSlots = ["12:00", "12:30", "13:00", "13:30", "14:00", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"]

export default function SalonEventosPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    purpose: "",
    notes: "",
  })

  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const addReservation = useReservationStore((state) => state.addReservation)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    addReservation({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      date: formData.date,
      time: formData.time,
      guests: Number.parseInt(formData.guests),
      location: "Salón de Eventos", // Updated location name
      purpose: formData.purpose as any,
      notes: formData.notes,
    })

    alert("¡Reserva confirmada para Salón de Eventos!") // Updated alert message

    setFormData({
      name: "",
      email: "",
      phone: "",
      date: "",
      time: "",
      guests: "2",
      purpose: "",
      notes: "",
    })
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <div
          className="relative h-[300px] bg-cover bg-center"
          style={{ backgroundImage: "url('/cozy-restaurant-ambiance.jpg')" }}
        >
          <div className="absolute inset-0 bg-primary/80 flex items-center justify-center">
            <div className="text-center text-primary-foreground">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Salón de Eventos</h1>
              <p className="text-lg max-w-2xl mx-auto leading-relaxed px-4">
                Espacio elegante perfecto para celebraciones y eventos corporativos
              </p>
            </div>
          </div>
        </div>

        <section className="py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="mb-12">
              <h2 className="text-3xl font-bold mb-6 text-primary text-center">Galería del Local</h2>
              <div className="relative max-w-4xl mx-auto">
                <div className="relative h-[400px] rounded-lg overflow-hidden">
                  <img
                    src={galleryImages[currentImageIndex].url || "/placeholder.svg"}
                    alt={galleryImages[currentImageIndex].alt}
                    className="w-full h-full object-cover"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-primary-foreground"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-primary-foreground"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>
                </div>
                <div className="flex justify-center gap-2 mt-4">
                  {galleryImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentImageIndex ? "bg-cta" : "bg-primary/30"
                      }`}
                      aria-label={`Ver imagen ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="p-6 text-center">
                <MapPin className="h-8 w-8 text-cta mx-auto mb-3" />
                <h3 className="font-semibold text-primary mb-2">Dirección</h3>
                <p className="text-sm text-muted-foreground">Plaza de Eventos 789</p>
              </Card>
              <Card className="p-6 text-center">
                <Phone className="h-8 w-8 text-cta mx-auto mb-3" />
                <h3 className="font-semibold text-primary mb-2">Teléfono</h3>
                <p className="text-sm text-muted-foreground">+34 914 567 890</p>
              </Card>
              <Card className="p-6 text-center">
                <Clock className="h-8 w-8 text-cta mx-auto mb-3" />
                <h3 className="font-semibold text-primary mb-2">Horario</h3>
                <p className="text-sm text-muted-foreground">L-D: 11:30 - 23:00</p>
              </Card>
            </div>

            <h2 className="text-3xl font-bold mb-8 text-primary text-center">Menú Destacado</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {menuItems.map((item) => (
                <Card key={item.name} className="overflow-hidden">
                  <img src={item.image || "/placeholder.svg"} alt={item.name} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <h3 className="font-semibold text-primary mb-1">{item.name}</h3>
                    <p className="text-cta font-bold">{item.price}</p>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="h-6 w-6 text-cta" />
                <h2 className="text-2xl font-semibold text-primary">Reserva tu Mesa - Salón de Eventos</h2>
              </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                  <div className="space-y-2">
                    <Label htmlFor="date" className="text-primary">
                      Fecha
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                      className="border-primary/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="time" className="text-primary">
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
                    <Label htmlFor="guests" className="text-primary">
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
                    className="border-primary/20 min-h-[80px]"
                  />
                </div>

                <Button type="submit" className="w-full bg-cta hover:bg-cta/90 text-cta-foreground" size="lg">
                  Confirmar Reserva
                </Button>
              </form>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
