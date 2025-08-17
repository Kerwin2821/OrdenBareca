"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Image from "next/image"
import { ImageCarousel } from "@/components/image-carousel" // Importar el nuevo componente

export default function LoginPage() {
  const [username, setUsername] = useState("admin")
  const [password, setPassword] = useState("admin")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    console.log("🚀 Iniciando proceso de login...")

    try {
      await login(username, password)
      console.log("✅ Login exitoso, redirigiendo...")
      router.push("/dashboard")
    } catch (err: any) {
      console.error("❌ Error en login:", err)

      let errorMessage = "Error desconocido al iniciar sesión."

      if (err.message) {
        if (err.message.includes("Failed to fetch")) {
          errorMessage =
            "No se puede conectar al servidor. Verifica que el servidor esté funcionando y que la URL sea correcta."
        } else if (err.message.includes("401")) {
          errorMessage = "Credenciales inválidas. Verifica tu usuario y contraseña."
        } else if (err.message.includes("403")) {
          errorMessage = "Acceso denegado. No tienes permisos para acceder al sistema."
        } else if (err.message.includes("500")) {
          errorMessage = "Error interno del servidor. Contacta al administrador."
        } else {
          errorMessage = `Error: ${err.message}`
        }
      }

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL

  const carouselImages = [
    { src: "/images/business-meeting-1.png", alt: "Grupo de profesionales en una reunión de negocios" },
    { src: "/images/business-meeting-2.png", alt: "Siluetas de profesionales de negocios en una oficina" },
    { src: "/images/business-meeting-3.png", alt: "Equipo diverso en una reunión de negocios" },
  ]

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Columna Izquierda: Formulario de Login */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-4 md:w-1/2">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Image src="/seguro-logo.png" alt="Company Logo" width={240} height={240} className="mx-auto mb-4" />
            <CardTitle className="text-2xl font-bold">Iniciar Sesión</CardTitle>
            <CardDescription>Accede al sistema de gestión de órdenes de retiro</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Información de debugging */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg text-xs">
              <p>
                <strong>Modo:</strong> Proxy Local (evita problemas de CORS)
              </p>
              <p>
                <strong>API URL:</strong> {apiUrl || "No configurada"}
              </p>
              <p>
                <strong>Usuario por defecto:</strong> admin
              </p>
              <p>
                <strong>Contraseña por defecto:</strong> admin
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription className="text-sm whitespace-pre-line">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="username">Usuario</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={loading}
                  placeholder="admin"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  placeholder="admin"
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Columna Derecha: Rota Banner */}
      <div className="relative flex-1 hidden md:block md:w-1/2 min-h-[300px] md:min-h-screen">
        <ImageCarousel images={carouselImages} />
      </div>
    </div>
  )
}
