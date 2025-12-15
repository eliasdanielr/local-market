"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShoppingCart } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

export function AddToCartButton({ productId, minQuantity }: { productId: string; minQuantity: number }) {
  const [quantity, setQuantity] = useState(minQuantity)
  const router = useRouter()

  const handleAddToCart = () => {
    // Store cart in localStorage for now (will implement proper cart system in order system task)
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    const existingItem = cart.find((item: any) => item.productId === productId)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      cart.push({ productId, quantity })
    }

    localStorage.setItem("cart", JSON.stringify(cart))
    router.push("/cart")
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          min={minQuantity}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(minQuantity, Number.parseInt(e.target.value) || minQuantity))}
        />
      </div>
      <Button onClick={handleAddToCart} className="w-full" size="lg">
        <ShoppingCart className="mr-2 h-5 w-5" />
        Add to Cart
      </Button>
    </div>
  )
}
