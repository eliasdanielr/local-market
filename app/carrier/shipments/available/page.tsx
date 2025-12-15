import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Package } from "lucide-react"

export default async function AvailableShipmentsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get unassigned shipments
  const { data: shipments } = await supabase
    .from("shipments")
    .select(
      `
      *,
      orders(
        id,
        total_amount,
        profiles:orders_customer_id_fkey(full_name)
      )
    `,
    )
    .is("carrier_id", null)
    .eq("status", "pending")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Available Shipments</h1>
          <p className="text-slate-600 mt-1">Find shipments ready for pickup</p>
        </div>

        {shipments && shipments.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shipments.map((shipment) => (
              <Card key={shipment.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">Order #{shipment.order_id.slice(0, 8)}</CardTitle>
                  <CardDescription>Posted {new Date(shipment.created_at).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-xs font-medium text-slate-900">Pickup</p>
                          <p className="text-sm text-slate-600">{shipment.pickup_address}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-green-600 mt-0.5" />
                        <div>
                          <p className="text-xs font-medium text-slate-900">Delivery</p>
                          <p className="text-sm text-slate-600">{shipment.delivery_address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-lg mb-4">
                    <p className="text-xs text-emerald-700 font-medium">Estimated Earnings</p>
                    <p className="text-lg font-bold text-emerald-900">
                      ${((Number(shipment.orders?.total_amount) || 0) * 0.1).toFixed(2)}
                    </p>
                  </div>
                  <Button className="w-full">Accept Delivery</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No available shipments</h3>
              <p className="text-slate-500">Check back later for new delivery opportunities</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
