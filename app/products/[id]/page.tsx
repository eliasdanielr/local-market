import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Package, Star, Truck, ShieldCheck } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { AddToCartButton } from "@/components/products/add-to-cart-button"

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from("products")
    .select(
      `
      *,
      categories(name),
      profiles(id, full_name, rating, total_ratings)
    `,
    )
    .eq("id", id)
    .single()

  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Product Image */}
          <Card>
            <CardContent className="p-6">
              <div className="aspect-square relative bg-slate-100 rounded-lg overflow-hidden">
                {product.image_url ? (
                  <Image
                    src={product.image_url || "/placeholder.svg"}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Package className="h-24 w-24 text-slate-300" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Product Info - Traducido */}
          <div>
            <div className="mb-4">
              <Badge variant="secondary" className="mb-2">
                {product.categories?.name || "Sin categoría"}
              </Badge>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{product.name}</h1>
              <p className="text-slate-600">{product.description}</p>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-baseline gap-2">
                  <CardTitle className="text-4xl">${Number(product.price).toFixed(2)}</CardTitle>
                  <span className="text-slate-500">por {product.unit}</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-slate-500">En Stock</p>
                    <p className="text-lg font-medium text-slate-900">
                      {product.stock_quantity} {product.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Pedido Mín.</p>
                    <p className="text-lg font-medium text-slate-900">
                      {product.min_order_quantity} {product.unit}
                    </p>
                  </div>
                </div>

                <AddToCartButton productId={product.id} minQuantity={product.min_order_quantity} />
              </CardContent>
            </Card>

            {/* Supplier Info - Traducido y cambiado a teal */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Información del Proveedor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium text-slate-900">{product.profiles?.full_name || "Proveedor"}</p>
                    {product.profiles && product.profiles.total_ratings > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{Number(product.profiles.rating).toFixed(1)}</span>
                        <span className="text-sm text-slate-500">({product.profiles.total_ratings} reseñas)</span>
                      </div>
                    )}
                  </div>
                  <ShieldCheck className="h-8 w-8 text-teal-600" />
                </div>
                <Link href={`/suppliers/${product.supplier_id}`}>
                  <Button variant="outline" className="w-full bg-transparent">
                    Ver Perfil del Proveedor
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Additional Info - Traducido y cambiado a tonos teal/cyan */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                  <Truck className="h-6 w-6 text-teal-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Entrega Rápida</p>
                  <p className="text-sm text-slate-500">Recíbelo rápidamente</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-cyan-100 flex items-center justify-center">
                  <ShieldCheck className="h-6 w-6 text-cyan-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Proveedor Verificado</p>
                  <p className="text-sm text-slate-500">Calidad garantizada</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                  <Package className="h-6 w-6 text-teal-700" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Productos Frescos</p>
                  <p className="text-sm text-slate-500">Directo del proveedor</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
