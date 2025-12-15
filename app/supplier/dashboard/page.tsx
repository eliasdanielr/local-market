import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, DollarSign, Clock } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function SupplierDashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get supplier profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "supplier") {
    redirect("/dashboard")
  }

  // Get supplier stats
  const { data: products } = await supabase.from("products").select("*").eq("supplier_id", user.id)

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("supplier_id", user.id)
    .order("created_at", { ascending: false })

  const activeProducts = products?.filter((p) => p.is_active).length || 0
  const totalOrders = orders?.length || 0
  const pendingOrders = orders?.filter((o) => o.status === "pending" || o.status === "confirmed").length || 0
  const totalRevenue =
    orders?.filter((o) => o.status === "delivered").reduce((sum, order) => sum + Number(order.total_amount), 0) || 0

  const recentOrders = orders?.slice(0, 5) || []

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Panel de Proveedor</h1>
          <p className="text-slate-600 mt-1">Bienvenido de nuevo, {profile?.full_name || "Proveedor"}</p>
        </div>

        {/* Stats Grid - Traducido y cambiado a colores teal/cyan */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Productos Activos</CardTitle>
              <Package className="h-4 w-4 text-teal-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{activeProducts}</div>
              <p className="text-xs text-slate-500 mt-1">Listados en el mercado</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pedidos Totales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{totalOrders}</div>
              <p className="text-xs text-slate-500 mt-1">Todos los pedidos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pedidos Pendientes</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{pendingOrders}</div>
              <p className="text-xs text-slate-500 mt-1">Esperando procesar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Ingresos Totales</CardTitle>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">${totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Pedidos completados</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions - Traducido */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>Gestiona tus productos y pedidos</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Link href="/supplier/products/new">
              <Button>Agregar Nuevo Producto</Button>
            </Link>
            <Link href="/supplier/products">
              <Button variant="outline">Gestionar Productos</Button>
            </Link>
            <Link href="/supplier/orders">
              <Button variant="outline">Ver Todos los Pedidos</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Orders - Traducido y colores actualizados */}
        <Card>
          <CardHeader>
            <CardTitle>Pedidos Recientes</CardTitle>
            <CardDescription>Tus últimos pedidos de clientes</CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div>
                      <p className="font-medium text-slate-900">Pedido #{order.id.slice(0, 8)}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString("es-ES")} • $
                        {Number(order.total_amount).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          order.status === "delivered"
                            ? "bg-cyan-100 text-cyan-700"
                            : order.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-teal-100 text-teal-700"
                        }`}
                      >
                        {order.status === "delivered"
                          ? "Entregado"
                          : order.status === "pending"
                            ? "Pendiente"
                            : order.status === "confirmed"
                              ? "Confirmado"
                              : order.status === "preparing"
                                ? "Preparando"
                                : order.status}
                      </span>
                      <Link href={`/supplier/orders/${order.id}`}>
                        <Button size="sm" variant="ghost">
                          Ver
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No hay pedidos aún</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
