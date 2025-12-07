import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const cocktails = [
  {
    id: 1,
    name: "Mojito Clásico",
    description: "Ron blanco, menta fresca, lima y soda",
    price: "12.00",
    image: "/mojito-cocktail-with-mint-leaves-and-lime.jpg",
    featured: true,
  },
  {
    id: 2,
    name: "Negroni Signature",
    description: "Gin premium, Campari y vermut dulce",
    price: "14.00",
    image: "/negroni-cocktail.png",
    featured: true,
  },
  {
    id: 3,
    name: "Margarita de Mango",
    description: "Tequila, licor de naranja, mango fresco",
    price: "13.50",
    image: "/mango-margarita-with-salt-rim.jpg",
    featured: true,
  },
  {
    id: 4,
    name: "Espresso Martini",
    description: "Vodka, licor de café y espresso",
    price: "13.00",
    image: "/espresso-martini-with-coffee-beans.jpg",
    featured: true,
  },
  {
    id: 5,
    name: "Old Fashioned",
    description: "Bourbon, angostura y azúcar",
    price: "15.00",
    image: "/old-fashioned-whiskey-cocktail-with-orange-peel.jpg",
    featured: true,
  },
]

export function FeaturedCocktails() {
  return (
    <section className="py-16 px-4 bg-secondary">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-accent text-accent-foreground">Destacados</Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary text-balance">Nuestros Cócteles Estrella</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Descubre nuestra selección de cócteles artesanales, preparados con los mejores ingredientes y la pasión de
            nuestros mixólogos
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {cocktails.map((cocktail) => (
            <Card key={cocktail.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={cocktail.image || "/placeholder.svg"}
                  alt={cocktail.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {cocktail.featured && (
                  <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground">Popular</Badge>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-1 text-primary">{cocktail.name}</h3>
                <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">
                  {cocktail.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-primary">{cocktail.price}€</span>
                  <Button size="sm" className="bg-cta hover:bg-cta/90 text-cta-foreground">
                    Añadir
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <Button
            size="lg"
            variant="outline"
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
          >
            Ver Todos los Cócteles
          </Button>
        </div>
      </div>
    </section>
  )
}
