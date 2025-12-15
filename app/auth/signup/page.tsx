"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<"customer" | "supplier" | "carrier">("customer")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      console.log("[v0] Starting signup process...")
      console.log("[v0] User details:", { email, role, fullName, phone })

      const redirectUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback`
          : process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || "http://localhost:3000/auth/callback"

      console.log("[v0] Redirect URL:", redirectUrl)

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            phone: phone,
            role: role,
          },
        },
      })

      if (signUpError) {
        console.error("[v0] Signup error:", signUpError)
        console.error("[v0] Error details:", {
          message: signUpError.message,
          status: signUpError.status,
          name: signUpError.name,
        })

        if (signUpError.message.includes("confirmation email")) {
          setError(
            "Email confirmation is required but not configured. Please contact the administrator to disable email confirmation in Supabase Dashboard: Authentication → Providers → Email → Toggle OFF 'Confirm email'",
          )
        } else if (signUpError.message.includes("already registered")) {
          setError("This email is already registered. Please sign in instead.")
        } else {
          setError(signUpError.message)
        }
        return
      }

      console.log("[v0] Signup successful!")
      console.log("[v0] User data:", data.user)
      console.log("[v0] Session:", data.session)

      if (data.user && !data.session) {
        // Email confirmation is required
        console.log("[v0] Email confirmation required")
        setSuccess(true)
      } else if (data.session) {
        // Auto-confirmed, redirect to appropriate dashboard
        console.log("[v0] User auto-confirmed, redirecting...")
        const redirectPath =
          role === "supplier" ? "/supplier/dashboard" : role === "carrier" ? "/carrier/dashboard" : "/dashboard"
        router.push(redirectPath)
      }
    } catch (error: unknown) {
      console.error("[v0] Caught error in signup:", error)
      if (error instanceof Error) {
        console.error("[v0] Error message:", error.message)
        console.error("[v0] Error stack:", error.stack)
      }
      setError(error instanceof Error ? error.message : "An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-teal-100 mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-teal-600" />
              </div>
              <CardTitle className="text-xl text-center">Revisa Tu Correo</CardTitle>
              <CardDescription className="text-center">
                Enviamos un enlace de confirmación a <strong>{email}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Haz clic en el enlace del correo para verificar tu cuenta. Si no lo ves, revisa tu carpeta de spam.
                </AlertDescription>
              </Alert>
              <div className="mt-4 text-center text-sm">
                <Link href="/auth/login" className="underline underline-offset-4 text-teal-600 hover:text-teal-700">
                  Volver a Iniciar Sesión
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold text-slate-900">Crear Cuenta</h1>
            <p className="text-sm text-slate-600">Únete a nuestra comunidad del mercado</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Registrarse</CardTitle>
              <CardDescription>Completa tus datos para comenzar</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignUp}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="fullName">Nombre Completo</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Juan Pérez"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Correo Electrónico</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@ejemplo.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Número de Teléfono</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+52 (555) 123-4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Soy un...</Label>
                    <Select value={role} onValueChange={(value: any) => setRole(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona tu rol" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer">Cliente</SelectItem>
                        <SelectItem value="supplier">Proveedor</SelectItem>
                        <SelectItem value="carrier">Transportista</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Contraseña</Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creando cuenta..." : "Crear Cuenta"}
                  </Button>
                </div>
                <div className="mt-4 text-center text-sm">
                  ¿Ya tienes una cuenta?{" "}
                  <Link href="/auth/login" className="underline underline-offset-4 text-teal-600 hover:text-teal-700">
                    Iniciar sesión
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
