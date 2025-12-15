"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [errorMessage, setErrorMessage] = useState<string>("")

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const code = searchParams.get("code")

        if (!code) {
          setStatus("error")
          setErrorMessage("No verification code found in URL")
          return
        }

        const supabase = createClient()

        // Exchange the code for a session
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)

        if (error) {
          console.error("[v0] Email verification error:", error)
          setStatus("error")
          setErrorMessage(error.message)
          return
        }

        if (data.user) {
          console.log("[v0] Email verified successfully for user:", data.user.id)
          setStatus("success")

          // Get user role and redirect to appropriate dashboard
          const role = data.user.user_metadata?.role || "customer"

          setTimeout(() => {
            const redirectPath =
              role === "supplier" ? "/supplier/dashboard" : role === "carrier" ? "/carrier/dashboard" : "/dashboard"
            router.push(redirectPath)
          }, 2000)
        }
      } catch (err) {
        console.error("[v0] Unexpected error during verification:", err)
        setStatus("error")
        setErrorMessage(err instanceof Error ? err.message : "An unexpected error occurred")
      }
    }

    verifyEmail()
  }, [searchParams, router])

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-4">
              {status === "loading" && <Loader2 className="w-6 h-6 animate-spin text-green-600" />}
              {status === "success" && (
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
              )}
              {status === "error" && (
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
              )}
            </div>
            <CardTitle className="text-xl text-center">
              {status === "loading" && "Verifying Email..."}
              {status === "success" && "Email Verified!"}
              {status === "error" && "Verification Failed"}
            </CardTitle>
            <CardDescription className="text-center">
              {status === "loading" && "Please wait while we verify your email address"}
              {status === "success" && "Your email has been successfully verified. Redirecting to your dashboard..."}
              {status === "error" && errorMessage}
            </CardDescription>
          </CardHeader>
          {status === "error" && (
            <CardContent>
              <div className="flex flex-col gap-2">
                <Button asChild variant="default" className="w-full">
                  <Link href="/auth/signup">Try Signing Up Again</Link>
                </Button>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/auth/login">Go to Sign In</Link>
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
