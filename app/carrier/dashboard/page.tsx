import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Truck, Package, CheckCircle, DollarSign } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function CarrierDashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Get carrier profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "carrier") {
    redirect("/dashboard")
  }

  // Get carrier shipments
  const { data: shipments } = await supabase
    .from("shipments")
    .select(
      `
      *,
      orders(
        id,
        total_amount,
        customer_id,
        profiles:orders_customer_id_fkey(full_name, email)
      )
    `,
    )
    .eq("carrier_id", user.id)
    .order("created_at", { ascending: false })

  const totalShipments = shipments?.length || 0
  const activeShipments =
    shipments?.filter((s) => s.status === "picked_up" || s.status === "in_transit" || s.status === "assigned").length ||
    0
  const completedShipments = shipments?.filter((s) => s.status === "delivered").length || 0

  // Calculate estimated earnings (10% of order value for delivered shipments)
  const totalEarnings =
    shipments
      ?.filter((s) => s.status === "delivered")
      .reduce((sum, shipment) => sum + Number(shipment.orders?.total_amount || 0) * 0.1, 0) || 0

  const pendingShipments = shipments?.filter((s) => s.status === "pending" || s.status === "assigned").slice(0, 5) || []

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Carrier Dashboard</h1>
          <p className="text-slate-600 mt-1">Welcome back, {profile?.full_name || "Carrier"}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Deliveries</CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{totalShipments}</div>
              <p className="text-xs text-slate-500 mt-1">All time shipments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Active Deliveries</CardTitle>
              <Truck className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{activeShipments}</div>
              <p className="text-xs text-slate-500 mt-1">In progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{completedShipments}</div>
              <p className="text-xs text-slate-500 mt-1">Successfully delivered</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">${totalEarnings.toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">From deliveries</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your deliveries and availability</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Link href="/carrier/shipments/available">
              <Button>View Available Shipments</Button>
            </Link>
            <Link href="/carrier/shipments">
              <Button variant="outline">My Deliveries</Button>
            </Link>
            <Link href="/carrier/settings">
              <Button variant="outline">Update Availability</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Pending Shipments */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Shipments</CardTitle>
            <CardDescription>Shipments assigned or awaiting pickup</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingShipments.length > 0 ? (
              <div className="space-y-4">
                {pendingShipments.map((shipment) => (
                  <div key={shipment.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div>
                      <p className="font-medium text-slate-900">{shipment.tracking_number}</p>
                      <p className="text-sm text-slate-500">
                        Order #{shipment.order_id.slice(0, 8)} •{" "}
                        {shipment.orders?.profiles?.full_name || shipment.orders?.profiles?.email}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {shipment.pickup_address} → {shipment.delivery_address.slice(0, 30)}...
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          shipment.status === "assigned" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {shipment.status.replace("_", " ")}
                      </span>
                      <Link href={`/carrier/shipments/${shipment.id}`}>
                        <Button size="sm" variant="ghost">
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No pending shipments</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
