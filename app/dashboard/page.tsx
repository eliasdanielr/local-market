import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingCart, Package, Truck, Star } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function CustomerDashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get customer profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get customer orders
  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items(*),
      shipments(*)
    `,
    )
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })

  const totalOrders = orders?.length || 0
  const activeOrders =
    orders?.filter(
      (o) =>
        o.status === "pending" || o.status === "confirmed" || o.status === "preparing" || o.status === "in_transit",
    ).length || 0
  const completedOrders = orders?.filter((o) => o.status === "delivered").length || 0
  const totalSpent =
    orders?.filter((o) => o.status === "delivered").reduce((sum, order) => sum + Number(order.total_amount), 0) || 0

  const recentOrders = orders?.slice(0, 5) || []

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Mi Panel de Control</h1>
          <p className="text-slate-600 mt-1">Bienvenido de nuevo, {profile?.full_name || "Cliente"}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pedidos Totales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-teal-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{totalOrders}</div>
              <p className="text-xs text-slate-500 mt-1">Todos los pedidos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pedidos Activos</CardTitle>
              <Package className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{activeOrders}</div>
              <p className="text-xs text-slate-500 mt-1">En progreso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Completados</CardTitle>
              <Truck className="h-4 w-4 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{completedOrders}</div>
              <p className="text-xs text-slate-500 mt-1">Pedidos entregados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Gastado</CardTitle>
              <Star className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">${totalSpent.toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Valor total</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>Navega productos y gestiona tus pedidos</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Link href="/products">
              <Button>Ver Productos</Button>
            </Link>
            <Link href="/orders">
              <Button variant="outline">Ver Todos los Pedidos</Button>
            </Link>
            <Link href="/orders/track">
              <Button variant="outline">Rastrear Envíos</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Pedidos Recientes</CardTitle>
            <CardDescription>Tus últimas compras</CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">Pedido #{order.id.slice(0, 8)}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString("es-ES")} • {order.order_items?.length || 0}{" "}
                        artículos
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium text-slate-900">${Number(order.total_amount).toFixed(2)}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            order.status === "delivered"
                              ? "bg-cyan-100 text-cyan-700"
                              : order.status === "in_transit"
                                ? "bg-teal-100 text-teal-700"
                                : order.status === "cancelled"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {order.status === "delivered"
                            ? "Entregado"
                            : order.status === "in_transit"
                              ? "En Tránsito"
                              : order.status === "preparing"
                                ? "Preparando"
                                : order.status === "confirmed"
                                  ? "Confirmado"
                                  : order.status === "pending"
                                    ? "Pendiente"
                                    : order.status === "cancelled"
                                      ? "Cancelado"
                                      : order.status}
                        </span>
                      </div>
                      <Link href={`/orders/${order.id}`}>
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
                <p className="text-slate-500 mb-4">No hay pedidos aún</p>
                <Link href="/products">
                  <Button>Comenzar a Comprar</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
