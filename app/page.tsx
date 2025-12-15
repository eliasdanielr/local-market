import { Navbar } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Truck, Package, Shield, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-600 to-cyan-800 text-white py-20 bg-[rgba(13,148,136,1)]">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-balance">
              Tu Mercado Local de Productos Frescos
            </h1>
            <p className="text-xl text-teal-100 mb-8 leading-relaxed text-pretty">
              Conéctate directamente con proveedores verificados en tu área. Productos consumibles frescos entregados
              rápidamente por transportistas calificados.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" variant="secondary" className="bg-white text-teal-600 hover:bg-slate-100">
                  Ver Productos
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-teal-700 bg-transparent"
                >
                  Registrarse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">¿Por Qué Elegir LocalMarket?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Una solución de mercado completa que conecta clientes, proveedores y transportistas
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                  <ShoppingBag className="h-6 w-6 text-teal-600" />
                </div>
                <CardTitle>Para Clientes</CardTitle>
                <CardDescription>
                  Navega productos locales frescos de proveedores verificados en tu área
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-cyan-100 flex items-center justify-center mb-4">
                  <Package className="h-6 w-6 text-cyan-600" />
                </div>
                <CardTitle>Para Proveedores</CardTitle>
                <CardDescription>Lista tus productos y alcanza más clientes en tu mercado local</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                  <Truck className="h-6 w-6 text-teal-700" />
                </div>
                <CardTitle>Para Transportistas</CardTitle>
                <CardDescription>
                  Encuentra trabajos de entrega y gana dinero transportando productos locales
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-full bg-cyan-100 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-cyan-700" />
                </div>
                <CardTitle>Verificado y Seguro</CardTitle>
                <CardDescription>Todos los usuarios están verificados con calificaciones y reseñas</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Cómo Funciona</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Pasos simples para comenzar</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-teal-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Regístrate</h3>
              <p className="text-slate-600 text-sm">
                Crea tu cuenta como cliente, proveedor o transportista en minutos
              </p>
            </div>

            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-teal-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Navega o Lista</h3>
              <p className="text-slate-600 text-sm">
                Clientes navegan productos, proveedores listan artículos, transportistas encuentran entregas
              </p>
            </div>

            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-teal-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Conecta y Entrega</h3>
              <p className="text-slate-600 text-sm">
                Completa transacciones con rastreo en tiempo real y entrega verificada
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">¿Listo para Comenzar?</h2>
          <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
            Únete a nuestra creciente comunidad de clientes, proveedores y transportistas hoy
          </p>
          <Link href="/auth/signup">
            <Button size="lg">Crear Tu Cuenta</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm">© 2025 LocalMarket. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
