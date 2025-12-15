"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Package } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { DeleteConfirmationDialog } from "@/components/modals/delete-confirmation-dialog"
import { useRouter } from "next/navigation"

export default function SupplierProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/auth/login")
      return
    }

    const { data } = await supabase
      .from("products")
      .select("*, categories(name)")
      .eq("supplier_id", user.id)
      .order("created_at", { ascending: false })

    setProducts(data || [])
  }

  const handleDeleteClick = (productId: string) => {
    setProductToDelete(productId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return

    setIsDeleting(true)
    try {
      const { error } = await supabase.from("products").delete().eq("id", productToDelete)

      if (error) throw error

      // Refresh products list
      await fetchProducts()
      setDeleteDialogOpen(false)
      setProductToDelete(null)
    } catch (error) {
      console.error("[v0] Error deleting product:", error)
      alert("Error al eliminar el producto")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Mis Productos</h1>
            <p className="text-slate-600 mt-1">Gestiona tus listados de productos</p>
          </div>
          <Link href="/supplier/products/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Producto
            </Button>
          </Link>
        </div>

        {products && products.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Card key={product.id}>
                <CardHeader className="pb-3">
                  <div className="aspect-video relative bg-slate-100 rounded-md overflow-hidden mb-3">
                    {product.image_url ? (
                      <Image
                        src={product.image_url || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Package className="h-12 w-12 text-slate-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{product.name}</CardTitle>
                      <CardDescription className="mt-1">{product.categories?.name || "Sin categoría"}</CardDescription>
                    </div>
                    <div
                      className={`text-xs px-2 py-1 rounded-full ${product.is_active ? "bg-teal-100 text-teal-700" : "bg-slate-100 text-slate-600"}`}
                    >
                      {product.is_active ? "Activo" : "Inactivo"}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold text-slate-900">${Number(product.price).toFixed(2)}</p>
                      <p className="text-sm text-slate-500">por {product.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">{product.stock_quantity} en stock</p>
                      <p className="text-xs text-slate-500">Pedido mín: {product.min_order_quantity}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/supplier/products/${product.id}/edit`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 bg-transparent"
                      onClick={() => handleDeleteClick(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No hay productos aún</h3>
              <p className="text-slate-500 mb-6">Comienza agregando tu primer producto al mercado</p>
              <Link href="/supplier/products/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Tu Primer Producto
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        title="¿Eliminar producto?"
        description="Esta acción no se puede deshacer. El producto será eliminado permanentemente del mercado."
        isLoading={isDeleting}
      />
    </div>
  )
}
