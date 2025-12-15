"use client"

import { createClient } from "@/lib/supabase/client"
import { Navbar } from "@/components/layout/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface CartItem {
  productId: string
  quantity: number
  product?: any
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [deliveryInstructions, setDeliveryInstructions] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchCartData = async () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]")

      if (cart.length > 0) {
        const productIds = cart.map((item: CartItem) => item.productId)
        const { data: products } = await supabase.from("products").select("*, profiles(full_name)").in("id", productIds)

        const itemsWithProducts = cart.map((item: CartItem) => ({
          ...item,
          product: products?.find((p) => p.id === item.productId),
        }))

        setCartItems(itemsWithProducts)
      }
    }

    fetchCartData()
  }, [supabase])

  const updateQuantity = (productId: string, delta: number) => {
    const newItems = cartItems.map((item) => {
      if (item.productId === productId) {
        const newQuantity = Math.max(item.product?.min_order_quantity || 1, item.quantity + delta)
        return { ...item, quantity: newQuantity }
      }
      return item
    })

    setCartItems(newItems)
    localStorage.setItem("cart", JSON.stringify(newItems.map(({ productId, quantity }) => ({ productId, quantity }))))
  }

  const removeItem = (productId: string) => {
    const newItems = cartItems.filter((item) => item.productId !== productId)
    setCartItems(newItems)
    localStorage.setItem("cart", JSON.stringify(newItems.map(({ productId, quantity }) => ({ productId, quantity }))))
  }

  const handleCheckout = async () => {
    if (!deliveryAddress) {
      setError("Por favor ingresa una dirección de entrega")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Por favor inicia sesión para hacer un pedido")

      // Group items by supplier
      const itemsBySupplier = cartItems.reduce(
        (acc, item) => {
          const supplierId = item.product.supplier_id
          if (!acc[supplierId]) {
            acc[supplierId] = []
          }
          acc[supplierId].push(item)
          return acc
        },
        {} as Record<string, CartItem[]>,
      )

      // Create orders for each supplier
      for (const [supplierId, items] of Object.entries(itemsBySupplier)) {
        const totalAmount = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0)

        // Create order
        const { data: order, error: orderError } = await supabase
          .from("orders")
          .insert({
            customer_id: user.id,
            supplier_id: supplierId,
            total_amount: totalAmount,
            delivery_address: deliveryAddress,
            delivery_instructions: deliveryInstructions,
            status: "pending",
          })
          .select()
          .single()

        if (orderError) throw orderError

        // Create order items
        const orderItems = items.map((item) => ({
          order_id: order.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: Number(item.product.price),
          subtotal: Number(item.product.price) * item.quantity,
        }))

        const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

        if (itemsError) throw itemsError
      }

      // Clear cart
      localStorage.removeItem("cart")
      router.push("/orders?success=true")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Ocurrió un error")
    } finally {
      setIsLoading(false)
    }
  }

  const total = cartItems.reduce((sum, item) => sum + (Number(item.product?.price) || 0) * item.quantity, 0)

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Carrito de Compras</h1>

        {cartItems.length > 0 ? (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.productId}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product?.image_url ? (
                          <Image
                            src={item.product.image_url || "/placeholder.svg"}
                            alt={item.product?.name || "Producto"}
                            width={96}
                            height={96}
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <ShoppingCart className="h-8 w-8 text-slate-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-slate-900 mb-1">{item.product?.name}</h3>
                        <p className="text-sm text-slate-500 mb-2">Por {item.product?.profiles?.full_name}</p>
                        <p className="text-lg font-bold text-slate-900">
                          ${Number(item.product?.price).toFixed(2)} por {item.product?.unit}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.productId)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center gap-2 border rounded-lg">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.productId, -1)}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-medium">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.productId, 1)}
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-lg font-bold text-slate-900">
                          ${((Number(item.product?.price) || 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Resumen del Pedido</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-medium text-slate-900">${total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Tarifa de Entrega</span>
                      <span className="font-medium text-teal-600">Calculado al finalizar</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between">
                      <span className="font-medium text-slate-900">Total</span>
                      <span className="text-xl font-bold text-slate-900">${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t pt-4">
                    <div className="grid gap-2">
                      <Label htmlFor="address">Dirección de Entrega *</Label>
                      <Textarea
                        id="address"
                        placeholder="Ingresa tu dirección completa de entrega"
                        rows={3}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="instructions">Instrucciones de Entrega</Label>
                      <Textarea
                        id="instructions"
                        placeholder="Instrucciones especiales para la entrega"
                        rows={2}
                        value={deliveryInstructions}
                        onChange={(e) => setDeliveryInstructions(e.target.value)}
                      />
                    </div>
                  </div>

                  {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

                  <Button onClick={handleCheckout} disabled={isLoading} className="w-full" size="lg">
                    {isLoading ? "Procesando..." : "Proceder al Pago"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ShoppingCart className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Tu carrito está vacío</h3>
              <p className="text-slate-500 mb-6">Agrega algunos productos para comenzar</p>
              <Link href="/products">
                <Button>Ver Productos</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
