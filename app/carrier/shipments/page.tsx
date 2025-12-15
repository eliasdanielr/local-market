import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Truck, Eye } from "lucide-react"
import Link from "next/link"

export default async function CarrierShipmentsPage() {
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
      orders(
        id,
        total_amount,
        customer_id,
        profiles:orders_customer_id_fkey(full_name, email, phone)
      )
    `,
    )
    .eq("carrier_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Deliveries</h1>
          <p className="text-slate-600 mt-1">Manage your assigned shipments</p>
        </div>

        {shipments && shipments.length > 0 ? (
          <div className="space-y-4">
            {shipments.map((shipment) => (
              <Card key={shipment.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{shipment.tracking_number}</CardTitle>
                      <CardDescription className="mt-1">
                        Order #{shipment.order_id.slice(0, 8)} •{" "}
                        {shipment.orders?.profiles?.full_name || shipment.orders?.profiles?.email}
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
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900 mb-1">Pickup Location</p>
                      <p className="text-sm text-slate-600">{shipment.pickup_address}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 mb-1">Delivery Location</p>
                      <p className="text-sm text-slate-600">{shipment.delivery_address}</p>
                    </div>
                  </div>
                  {shipment.orders?.profiles?.phone && (
                    <div className="mb-4 p-3 bg-slate-100 rounded-lg">
                      <p className="text-sm text-slate-600">Contact: {shipment.orders.profiles.phone}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div>
                      {shipment.estimated_delivery ? (
                        <>
                          <p className="text-sm text-slate-500">Estimated Delivery</p>
                          <p className="text-base font-medium text-slate-900">
                            {new Date(shipment.estimated_delivery).toLocaleDateString()}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500">No estimated delivery date</p>
                      )}
                    </div>
                    <Link href={`/carrier/shipments/${shipment.id}`}>
                      <Button>
                        <Eye className="mr-2 h-4 w-4" />
                        Manage
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Truck className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No deliveries yet</h3>
              <p className="text-slate-500 mb-6">Check available shipments to get started</p>
              <Link href="/carrier/shipments/available">
                <Button>View Available Shipments</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
