"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Package, User, MapPin, Phone, Mail, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

export default function SupplierOrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchOrder()
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          profiles!orders_customer_id_fkey(full_name, email, phone),
          order_items(*, products(name, unit)),
          shipments(*)
        `,
        )
        .eq("id", orderId)
        .eq("supplier_id", user.id)
        .single()

      if (error) throw error
      setOrder(data)
    } catch (error) {
      console.error("[v0] Error fetching order:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusUpdate = async (newStatus: string) => {
    setIsUpdating(true)
    try {
      const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", orderId)

      if (error) throw error

      await fetchOrder()
    } catch (error) {
      console.error("[v0] Error updating order status:", error)
      alert("Error al actualizar el estado del pedido")
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto p-6 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Pedido no encontrado</h3>
              <Link href="/supplier/orders">
                <Button>Volver a Pedidos</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-6">
          <Link href="/supplier/orders">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Pedidos
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Pedido #{order.id.slice(0, 8)}</h1>
              <p className="text-slate-600 mt-1">{new Date(order.created_at).toLocaleString()}</p>
            </div>
            <span
              className={`text-sm px-4 py-2 rounded-full font-medium ${
                order.status === "delivered"
                  ? "bg-green-100 text-green-700"
                  : order.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : order.status === "cancelled"
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700"
              }`}
            >
              {order.status === "pending"
                ? "Pendiente"
                : order.status === "confirmed"
                  ? "Confirmado"
                  : order.status === "in_transit"
                    ? "En Tránsito"
                    : order.status === "delivered"
                      ? "Entregado"
                      : "Cancelado"}
            </span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm text-slate-500">Nombre</p>
                <p className="font-medium">{order.profiles?.full_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 flex items-center gap-1">
                  <Mail className="h-3 w-3" /> Email
                </p>
                <p className="font-medium">{order.profiles?.email}</p>
              </div>
              {order.profiles?.phone && (
                <div>
                  <p className="text-sm text-slate-500 flex items-center gap-1">
                    <Phone className="h-3 w-3" /> Teléfono
                  </p>
                  <p className="font-medium">{order.profiles.phone}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Dirección de Entrega
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900">{order.delivery_address}</p>
              {order.delivery_notes && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-sm text-slate-500">Notas:</p>
                  <p className="text-sm text-slate-900">{order.delivery_notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Productos del Pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.order_items?.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.products?.name}</p>
                    <p className="text-sm text-slate-500">
                      ${Number(item.price).toFixed(2)} × {item.quantity} {item.products?.unit}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-slate-900">${Number(item.subtotal).toFixed(2)}</p>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 border-t-2">
                <p className="text-lg font-bold text-slate-900">Total</p>
                <p className="text-2xl font-bold text-teal-600">${Number(order.total_amount).toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estado del Pedido</CardTitle>
            <CardDescription>Actualiza el estado del pedido según su progreso</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Select value={order.status} onValueChange={handleStatusUpdate} disabled={isUpdating}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="in_transit">En Tránsito</SelectItem>
                  <SelectItem value="delivered">Entregado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
