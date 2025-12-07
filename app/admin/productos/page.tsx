"use client"

import { useState, useEffect } from "react"
import { AdminProtected } from "@/components/admin-protected"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { Search, Edit, Plus, Loader2, Euro } from "lucide-react"

interface Category {
  id: string
  name: string
  slug: string
}

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  categoryId: string
  category: Category
  type: "FOOD" | "DRINK" | "COCKTAIL" | "DESSERT"
  isAvailable: boolean
  isFeatured: boolean
}

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    type: "FOOD" as Product["type"],
    isAvailable: true,
    isFeatured: false,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
      ])

      if (productsRes.ok) {
        const data = await productsRes.json()
        setProducts(data.map((p: any) => ({
          ...p,
          price: Number(p.price),
        })))
      }

      if (categoriesRes.ok) {
        const data = await categoriesRes.json()
        setCategories(data)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los productos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      categoryId: product.categoryId,
      type: product.type,
      isAvailable: product.isAvailable,
      isFeatured: product.isFeatured,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!editingProduct) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          categoryId: formData.categoryId,
          type: formData.type,
          isAvailable: formData.isAvailable,
          isFeatured: formData.isFeatured,
        }),
      })

      if (response.ok) {
        const updatedProduct = await response.json()
        setProducts(products.map((p) =>
          p.id === editingProduct.id
            ? { ...updatedProduct, price: Number(updatedProduct.price) }
            : p
        ))
        setIsDialogOpen(false)
        toast({
          title: "Producto actualizado",
          description: `${formData.name} se ha actualizado correctamente`,
        })
      } else {
        throw new Error("Error al actualizar")
      }
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el producto",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleAvailable = async (product: Product) => {
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isAvailable: !product.isAvailable,
        }),
      })

      if (response.ok) {
        setProducts(products.map((p) =>
          p.id === product.id ? { ...p, isAvailable: !p.isAvailable } : p
        ))
        toast({
          title: product.isAvailable ? "Producto desactivado" : "Producto activado",
          description: `${product.name} ahora está ${!product.isAvailable ? "disponible" : "no disponible"}`,
        })
      }
    } catch (error) {
      console.error("Error toggling availability:", error)
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || product.categoryId === filterCategory
    return matchesSearch && matchesCategory
  })

  const getTypeLabel = (type: Product["type"]) => {
    switch (type) {
      case "FOOD": return "Comida"
      case "DRINK": return "Bebida"
      case "COCKTAIL": return "Cóctel"
      case "DESSERT": return "Postre"
      default: return type
    }
  }

  const getTypeBadgeColor = (type: Product["type"]) => {
    switch (type) {
      case "FOOD": return "bg-orange-500"
      case "DRINK": return "bg-blue-500"
      case "COCKTAIL": return "bg-purple-500"
      case "DESSERT": return "bg-pink-500"
      default: return "bg-gray-500"
    }
  }

  return (
    <AdminProtected>
      <div className="min-h-screen flex flex-col bg-background">
        <AdminHeader />

        <main className="flex-1 py-8 px-4">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-primary">Gestión de Productos</h1>
                <p className="text-muted-foreground mt-1">
                  Administra precios, disponibilidad y detalles de los productos
                </p>
              </div>
            </div>

            {/* Filtros */}
            <Card className="p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar productos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Filtrar por categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="text-sm text-muted-foreground">Total Productos</div>
                <div className="text-2xl font-bold text-primary">{products.length}</div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground">Disponibles</div>
                <div className="text-2xl font-bold text-green-500">
                  {products.filter((p) => p.isAvailable).length}
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground">No Disponibles</div>
                <div className="text-2xl font-bold text-red-500">
                  {products.filter((p) => !p.isAvailable).length}
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-sm text-muted-foreground">Destacados</div>
                <div className="text-2xl font-bold text-amber-500">
                  {products.filter((p) => p.isFeatured).length}
                </div>
              </Card>
            </div>

            {/* Tabla de Productos */}
            <Card>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Precio</TableHead>
                      <TableHead className="text-center">Disponible</TableHead>
                      <TableHead className="text-center">Destacado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow key={product.id} className={!product.isAvailable ? "opacity-50" : ""}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {product.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{product.category?.name}</TableCell>
                        <TableCell>
                          <Badge className={`${getTypeBadgeColor(product.type)} text-white`}>
                            {getTypeLabel(product.type)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-bold text-lg">{product.price.toFixed(2)}€</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Switch
                            checked={product.isAvailable}
                            onCheckedChange={() => handleToggleAvailable(product)}
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          {product.isFeatured && (
                            <Badge className="bg-amber-500 text-white">Destacado</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Editar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {!isLoading && filteredProducts.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No se encontraron productos
                </div>
              )}
            </Card>

            {/* Dialog de Edición */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Editar Producto</DialogTitle>
                  <DialogDescription>
                    Modifica los detalles del producto
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Precio (€)</Label>
                      <div className="relative">
                        <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type">Tipo</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value as Product["type"] })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="FOOD">Comida</SelectItem>
                          <SelectItem value="DRINK">Bebida</SelectItem>
                          <SelectItem value="COCKTAIL">Cóctel</SelectItem>
                          <SelectItem value="DESSERT">Postre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select
                      value={formData.categoryId}
                      onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="available"
                        checked={formData.isAvailable}
                        onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
                      />
                      <Label htmlFor="available">Disponible</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="featured"
                        checked={formData.isFeatured}
                        onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                      />
                      <Label htmlFor="featured">Destacado</Label>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Guardar Cambios
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </AdminProtected>
  )
}
