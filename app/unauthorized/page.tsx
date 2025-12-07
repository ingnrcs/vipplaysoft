import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShieldAlert } from "lucide-react"
import Link from "next/link"

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
            <ShieldAlert className="h-8 w-8 text-accent" />
          </div>

          <h1 className="text-2xl font-bold text-primary mb-3">Acceso No Autorizado</h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            No tienes permisos para acceder a esta sección. Por favor contacta con tu administrador si necesitas acceso.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/admin/dashboard" className="flex-1">
              <Button className="w-full bg-primary hover:bg-primary/90">Volver al Dashboard</Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Ir al Inicio
              </Button>
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  )
}
