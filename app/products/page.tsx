import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Package, Search } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default async function ProductsPage() {
  const supabase = await createClient()

  // Get all active products
  const { data: products } = await supabase
    .from("products")
    .select(
      `
      *,
      categories(name),
      profiles(full_name)
    `,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  // Get categories for filter
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section - Traducido y cambiado a colores teal */}
      <div className="bg-gradient-to-r from-teal-600 to-cyan-700 text-white py-16">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Productos Locales Frescos</h1>
          <p className="text-xl text-teal-100 mb-8">
            Descubre productos consumibles de calidad de proveedores locales verificados
          </p>
          <div className="max-w-2xl">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input placeholder="Buscar productos..." className="pl-10 bg-white border-0 h-12 text-slate-900" />
              </div>
              <Button size="lg" variant="secondary" className="h-12 bg-white text-teal-600 hover:bg-slate-100">
                Buscar
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <div className="bg-white border-b">
          <div className="container mx-auto px-6 py-4">
            <div className="flex gap-2 overflow-x-auto">
              <Button variant="outline" size="sm" className="whitespace-nowrap bg-transparent">
                Todos los Productos
              </Button>
              {categories.map((category) => (
                <Button key={category.id} variant="ghost" size="sm" className="whitespace-nowrap">
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products Grid - Traducido */}
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Productos Disponibles</h2>
          <p className="text-slate-600 mt-1">{products?.length || 0} productos disponibles</p>
        </div>

        {products && products.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <Card key={product.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="aspect-square relative bg-slate-100 rounded-md overflow-hidden mb-3">
                    {product.image_url ? (
                      <Image
                        src={product.image_url || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Package className="h-16 w-16 text-slate-300" />
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {product.categories?.name || "Sin categoría"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-3">
                    <p className="text-2xl font-bold text-slate-900">${Number(product.price).toFixed(2)}</p>
                    <p className="text-sm text-slate-500">por {product.unit}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-xs text-slate-500">Por {product.profiles?.full_name || "Proveedor"}</p>
                    <p className="text-xs text-slate-500">
                      Pedido mín: {product.min_order_quantity} {product.unit}
                    </p>
                  </div>
                  <Link href={`/products/${product.id}`}>
                    <Button className="w-full">Ver Detalles</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No hay productos disponibles</h3>
              <p className="text-slate-500">Vuelve más tarde para ver nuevos productos</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
