"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const slides = [
  {
    id: 1,
    image: "/elegant-bar-restaurant-interior-with-customers-enj.jpg",
    title: "Bienvenido a GAMMA",
    subtitle: "Donde la elegancia se encuentra con el sabor",
  },
  {
    id: 2,
    image: "/gourmet-food-plating-on-elegant-table-with-ambient.jpg",
    title: "Gastronomía de Excelencia",
    subtitle: "Platos únicos preparados por chefs expertos",
  },
  {
    id: 3,
    image: "/colorful-cocktails-being-prepared-by-bartender-in-.jpg",
    title: "Cócteles Artesanales",
    subtitle: "Creaciones únicas de nuestros mixólogos",
  },
  {
    id: 4,
    image: "/lively-restaurant-atmosphere-with-people-dining-an.jpg",
    title: "Ambiente Vibrante",
    subtitle: "El lugar perfecto para cada ocasión",
  },
  {
    id: 5,
    image: "/wine-bottles-and-glasses-in-sophisticated-bar-sett.jpg",
    title: "Selección Premium",
    subtitle: "Los mejores vinos y destilados",
  },
  {
    id: 6,
    image: "/dessert-and-coffee-in-elegant-restaurant-setting.jpg",
    title: "Postres Exquisitos",
    subtitle: "El final perfecto para tu comida",
  },
  {
    id: 7,
    image: "/outdoor-terrace-dining-area-at-sunset-with-people-.jpg",
    title: "Terrazas Exclusivas",
    subtitle: "Disfruta al aire libre",
  },
]

export function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  return (
    <section className="relative h-[500px] md:h-[600px] overflow-hidden bg-primary">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          <img src={slide.image || "/placeholder.svg"} alt={slide.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/40" />
          <div className="absolute inset-0 flex items-center justify-center text-center px-4">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 text-balance">{slide.title}</h1>
              <p className="text-xl md:text-2xl text-white/90 text-balance">{slide.subtitle}</p>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/30 text-white hover:bg-black/50 hover:text-white"
        onClick={prevSlide}
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/30 text-white hover:bg-black/50 hover:text-white"
        onClick={nextSlide}
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide ? "bg-white w-8" : "bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
