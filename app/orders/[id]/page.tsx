import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, MapPin, User, Phone, Mail } from "lucide-react"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      *,
      customer:profiles!orders_customer_id_fkey(full_name, email, phone),
      supplier:profiles!orders_supplier_id_fkey(full_name, email, phone),
      order_items(*, products(name, price, unit, image_url)),
      shipments(*, shipment_tracking(*))
    `,
    )
    .eq("id", id)
    .single()

  if (!order) {
    notFound()
  }

  // Check if user has access to this order
  if (order.customer_id !== user.id && order.supplier_id !== user.id) {
    redirect("/dashboard")
  }

  const isCustomer = order.customer_id === user.id

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-slate-900">Order Details</h1>
            <Badge
              variant="secondary"
              className={`${
                order.status === "delivered"
                  ? "bg-green-100 text-green-700"
                  : order.status === "in_transit"
                    ? "bg-blue-100 text-blue-700"
                    : order.status === "cancelled"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {order.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-slate-600">Order #{order.id}</p>
          <p className="text-sm text-slate-500">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
        </div>

        <div className="grid gap-6 mb-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.order_items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center">
                        <Package className="h-8 w-8 text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{item.products?.name}</p>
                        <p className="text-sm text-slate-500">
                          ${Number(item.unit_price).toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-slate-900">${Number(item.subtotal).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 mt-4 flex justify-between items-center">
                <span className="font-medium text-slate-900">Total Amount</span>
                <span className="text-2xl font-bold text-slate-900">${Number(order.total_amount).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {isCustomer ? "Supplier" : "Customer"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="font-medium text-slate-900">
                  {isCustomer ? order.supplier?.full_name : order.customer?.full_name}
                </p>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Mail className="h-4 w-4" />
                  {isCustomer ? order.supplier?.email : order.customer?.email}
                </div>
                {(isCustomer ? order.supplier?.phone : order.customer?.phone) && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="h-4 w-4" />
                    {isCustomer ? order.supplier?.phone : order.customer?.phone}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900">{order.delivery_address}</p>
                {order.delivery_instructions && (
                  <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm font-medium text-slate-900 mb-1">Special Instructions</p>
                    <p className="text-sm text-slate-600">{order.delivery_instructions}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Shipment Information */}
          {order.shipments && order.shipments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Shipment Tracking</CardTitle>
                <CardDescription>Track your order in real-time</CardDescription>
              </CardHeader>
              <CardContent>
                {order.shipments.map((shipment: any) => (
                  <div key={shipment.id}>
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">Tracking Number</p>
                      <p className="text-lg font-bold text-blue-900">{shipment.tracking_number}</p>
                      <p className="text-sm text-blue-600 mt-1 capitalize">
                        Status: {shipment.status.replace("_", " ")}
                      </p>
                    </div>

                    {shipment.shipment_tracking && shipment.shipment_tracking.length > 0 && (
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-slate-900">Tracking History</p>
                        {shipment.shipment_tracking
                          .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                          .map((tracking: any) => (
                            <div key={tracking.id} className="flex gap-3 text-sm">
                              <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="font-medium text-slate-900 capitalize">
                                  {tracking.status.replace("_", " ")}
                                </p>
                                {tracking.location && (
                                  <p className="text-slate-600 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {tracking.location}
                                  </p>
                                )}
                                {tracking.notes && <p className="text-slate-500">{tracking.notes}</p>}
                                <p className="text-xs text-slate-400 mt-1">
                                  {new Date(tracking.created_at).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
