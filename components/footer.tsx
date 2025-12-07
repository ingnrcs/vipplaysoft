import Link from "next/link"
import { Facebook, Instagram, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">VIP PLAY</h3>
            <p className="text-sm text-primary-foreground/80 leading-relaxed">
              Bar-restaurante elegante con tres locales para disfrutar de la mejor gastronomía y cócteles.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Locales</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/locales/la-playa" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  La Playa
                </Link>
              </li>
              <li>
                <Link href="/locales/sport-bar" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  Sport Bar
                </Link>
              </li>
              <li>
                <Link
                  href="/locales/salon-eventos"
                  className="text-primary-foreground/80 hover:text-cta transition-colors"
                >
                  Salón de Eventos
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Enlaces</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/menu" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  Menú
                </Link>
              </li>
              <li>
                <Link href="/cocteles" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  Cócteles
                </Link>
              </li>
              <li>
                <Link href="/reservas" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  Reservas
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="text-primary-foreground/80 hover:text-cta transition-colors">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Síguenos</h4>
            <div className="flex gap-4">
              <Link href="#" className="text-primary-foreground/80 hover:text-cta transition-colors">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-primary-foreground/80 hover:text-cta transition-colors">
                <Facebook className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-primary-foreground/80 hover:text-cta transition-colors">
                <Twitter className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-primary-foreground/20 text-center text-sm text-primary-foreground/60">
          <p>&copy; 2025 VIP PLAY Bar-Restaurante. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
