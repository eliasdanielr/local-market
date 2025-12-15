import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, MapPin, CheckCircle, Clock } from "lucide-react"

export default async function TrackOrdersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: shipments } = await supabase
    .from("shipments")
    .select(
      `
      *,
      orders!inner(
        id,
        customer_id,
        total_amount,
        created_at
      ),
      shipment_tracking(*)
    `,
    )
    .eq("orders.customer_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Track Shipments</h1>
          <p className="text-slate-600 mt-1">Real-time tracking for your orders</p>
        </div>

        {shipments && shipments.length > 0 ? (
          <div className="space-y-6">
            {shipments.map((shipment) => (
              <Card key={shipment.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Tracking: {shipment.tracking_number}</CardTitle>
                      <CardDescription className="mt-1">
                        Order #{shipment.order_id.slice(0, 8)} • {new Date(shipment.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        shipment.status === "delivered"
                          ? "bg-green-100 text-green-700"
                          : shipment.status === "in_transit"
                            ? "bg-blue-100 text-blue-700"
                            : shipment.status === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {shipment.status.replace("_", " ")}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm font-medium text-slate-900 mb-1">Pickup Address</p>
                      <p className="text-sm text-slate-600">{shipment.pickup_address}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 mb-1">Delivery Address</p>
                      <p className="text-sm text-slate-600">{shipment.delivery_address}</p>
                    </div>
                  </div>

                  {shipment.estimated_delivery && (
                    <div className="mb-6 p-3 bg-slate-100 rounded-lg">
                      <p className="text-sm text-slate-600">
                        Estimated Delivery: {new Date(shipment.estimated_delivery).toLocaleDateString()}
                      </p>
                    </div>
                  )}

                  {/* Tracking Timeline */}
                  {shipment.shipment_tracking && shipment.shipment_tracking.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-slate-900 mb-4">Tracking History</p>
                      <div className="space-y-4">
                        {shipment.shipment_tracking
                          .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                          .map((tracking: any, index: number) => (
                            <div key={tracking.id} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center ${index === 0 ? "bg-blue-600" : "bg-slate-300"}`}
                                >
                                  {tracking.status === "delivered" ? (
                                    <CheckCircle className="h-4 w-4 text-white" />
                                  ) : tracking.status === "in_transit" ? (
                                    <Package className="h-4 w-4 text-white" />
                                  ) : (
                                    <Clock className="h-4 w-4 text-white" />
                                  )}
                                </div>
                                {index < shipment.shipment_tracking.length - 1 && (
                                  <div className="w-0.5 h-12 bg-slate-200 my-1" />
                                )}
                              </div>
                              <div className="flex-1 pb-4">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-slate-900 capitalize">
                                    {tracking.status.replace("_", " ")}
                                  </p>
                                  <span className="text-xs text-slate-500">
                                    {new Date(tracking.created_at).toLocaleString()}
                                  </span>
                                </div>
                                {tracking.location && (
                                  <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {tracking.location}
                                  </p>
                                )}
                                {tracking.notes && <p className="text-sm text-slate-500 mt-1">{tracking.notes}</p>}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No shipments to track</h3>
              <p className="text-slate-500">Your shipments will appear here once orders are processed</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
