"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Menu, MapPin, ChevronDown, ShoppingCart, User, LogOut } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useCartStore } from "@/lib/cart-store"
import { useUserStore } from "@/lib/user-store"
import { LanguageSelector } from "@/components/language-selector"

const locations = [
  { id: 1, name: "La Playa", path: "/locales/la-playa" },
  { id: 2, name: "Sport Bar", path: "/locales/sport-bar" },
  { id: 3, name: "Salón de Eventos", path: "/locales/salon-eventos" },
]

export function Header() {
  const [selectedLocation, setSelectedLocation] = useState(locations[0])
  const totalItems = useCartStore((state) => state.getTotalItems())
  const { user, isAuthenticated, logout } = useUserStore()

  return (
    <header className="sticky top-0 z-50 w-full bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="text-2xl font-bold tracking-tight">VIP PLAY</div>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-cta transition-colors">
            Inicio
          </Link>
          <Link href="/menu" className="text-sm font-medium hover:text-cta transition-colors">
            Menú
          </Link>
          <Link href="/bebidas" className="text-sm font-medium hover:text-cta transition-colors">
            Bebidas
          </Link>
          <Link href="/ordenar" className="text-sm font-medium bg-cta text-cta-foreground px-3 py-1.5 rounded-full hover:bg-cta/90 transition-colors">
            Ordenar
          </Link>
          <Link href="/reservas" className="text-sm font-medium hover:text-cta transition-colors">
            Reservas
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-sm font-medium hover:text-cta transition-colors text-primary-foreground hover:bg-transparent"
              >
                Locales
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="bg-card">
              {locations.map((location) => (
                <DropdownMenuItem key={location.id} asChild>
                  <Link href={location.path} className="cursor-pointer">
                    {location.name}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSelector />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground"
              >
                <MapPin className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">{selectedLocation.name}</span>
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-card">
              {locations.map((location) => (
                <DropdownMenuItem
                  key={location.id}
                  onClick={() => setSelectedLocation(location)}
                  className="cursor-pointer"
                >
                  {location.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/carrito">
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground gap-2"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                  <span className="text-xs bg-cta text-cta-foreground px-2 py-0.5 rounded-full font-semibold">
                    {user.points}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card">
                <DropdownMenuItem asChild>
                  <Link href="/account" className="cursor-pointer">
                    Mi Cuenta
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm" variant="ghost" className="text-primary-foreground hover:bg-primary/80 gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Iniciar Sesión</span>
              </Button>
            </Link>
          )}

          <Button variant="ghost" size="icon" className="md:hidden text-primary-foreground hover:bg-primary/80">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
