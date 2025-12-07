import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { HeroCarousel } from "@/components/hero-carousel"
import { FeaturedCocktails } from "@/components/featured-cocktails"
import { Button } from "@/components/ui/button"
import { Utensils, Wine, MapPin, Award } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <HeroCarousel />

        {/* Features Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
                  <Utensils className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-primary">Gastronomía Exquisita</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Platos elaborados con ingredientes frescos y de la mejor calidad
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
                  <Wine className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-primary">Cócteles Signature</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Bebidas artesanales preparadas por nuestros mixólogos expertos
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
                  <MapPin className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-primary">Tres Locales</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Encuentra el local más cercano para disfrutar de nuestra experiencia
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cta text-cta-foreground mb-4">
                  <Award className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-primary">Programa de Puntos</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Gana puntos con cada compra y obtén descuentos exclusivos
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Cocktails */}
        <FeaturedCocktails />

        {/* CTA Section */}
        <section className="py-20 px-4 bg-primary text-primary-foreground">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Bienvenido a VIP PLAY</h2>
            <p className="text-lg mb-8 text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
              Reserva tu mesa ahora y disfruta de una experiencia culinaria inolvidable en cualquiera de nuestros tres
              locales
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/menu">
                <Button size="lg" className="bg-cta hover:bg-cta/90 text-cta-foreground">
                  Hacer Pedido
                </Button>
              </Link>
              <Link href="/reservas">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                >
                  Reservar Mesa
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-accent/20">
          <div className="container mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-primary">Atención Internacional</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              <div className="p-4">
                <div className="text-3xl mb-2">🇪🇸</div>
                <p className="text-sm font-medium text-foreground">Español</p>
              </div>
              <div className="p-4">
                <div className="text-3xl mb-2">🇬🇧</div>
                <p className="text-sm font-medium text-foreground">English</p>
              </div>
              <div className="p-4">
                <div className="text-3xl mb-2">🇨🇳</div>
                <p className="text-sm font-medium text-foreground">中文</p>
              </div>
              <div className="p-4">
                <div className="text-3xl mb-2">🇸🇦</div>
                <p className="text-sm font-medium text-foreground">العربية</p>
              </div>
            </div>
            <p className="text-muted-foreground mt-6 max-w-2xl mx-auto leading-relaxed">
              Nuestro sitio está disponible en múltiples idiomas para ofrecer la mejor experiencia a todos nuestros
              clientes
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
