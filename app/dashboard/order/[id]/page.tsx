"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import type { WithdrawalOrder } from "@/types/withdrawal"
import { apiProxyService as apiService } from "@/lib/api-proxy"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Printer, Loader2 } from "lucide-react"
import { StatusUpdateButton } from "@/components/status-update-button"

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<WithdrawalOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (params.id) {
      loadOrder(Number.parseInt(params.id as string))
    }
  }, [params.id])

  const loadOrder = async (id: number) => {
    try {
      setLoading(true)
      const data = await apiService.getWithdrawalOrder(id)
      setOrder(data)
    } catch (err) {
      setError("Error al cargar la orden. Por favor, intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      const updatedOrder = await apiService.updateOrderStatus(orderId, newStatus)
      setOrder(updatedOrder)
      console.log("✅ Estado actualizado exitosamente")
      alert("Estado actualizado exitosamente")
    } catch (error) {
      console.error("❌ Error al actualizar estado:", error)
      alert("Error al actualizar el estado de la orden. Por favor, intenta de nuevo.")
    }
  }

  const handlePrint = () => {
    if (!order) return

    const printContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1>Orden de Retiro #${order.id}</h1>
        <div style="margin: 20px 0;">
          <h3>Información General</h3>
          <p><strong>Fecha:</strong> ${new Date(order.dateTime).toLocaleString("es-ES")}</p>
          <p><strong>Monto:</strong> $${order.amount.toFixed(2)}</p>
          <p><strong>Estado:</strong> ${order.status}</p>
          <p><strong>Comentario:</strong> ${order.comment || "N/A"}</p>
          <p><strong>Información adicional:</strong> ${order.additionalInfo}</p>
        </div>
        
        <div style="margin: 20px 0;">
          <h3>Cliente</h3>
          <p><strong>Nombre:</strong> ${order.userCustomer.firstName} ${order.userCustomer.lastName}</p>
          <p><strong>Usuario:</strong> ${order.userCustomer.username}</p>
          <p><strong>Número de cliente:</strong> ${order.userCustomer.coreClientNumber}</p>
          <p><strong>Estado:</strong> ${order.userCustomer.userStatus}</p>
        </div>
        
        ${
          order.wireBeneficiary
            ? `
          <div style="margin: 20px 0;">
            <h3>Beneficiario Wire</h3>
            <p><strong>Nombre:</strong> ${order.wireBeneficiary.firstName} ${order.wireBeneficiary.lastName}</p>
            <p><strong>Alias:</strong> ${order.wireBeneficiary.alias}</p>
            <p><strong>Número de cuenta:</strong> ${order.wireBeneficiary.accountNumber}</p>
            <p><strong>Dirección:</strong> ${order.wireBeneficiary.beneficiaryAddress}</p>
            <p><strong>Banco intermediario:</strong> ${order.wireBeneficiary.hasIntermediaryBank ? "Sí" : "No"}</p>
          </div>
        `
            : ""
        }
        
        ${
          order.bsBankBeneficiary
            ? `
          <div style="margin: 20px 0;">
            <h3>Beneficiario Banco Nacional</h3>
            <p><strong>Nombre:</strong> ${order.bsBankBeneficiary.beneficiaryName}</p>
            <p><strong>Alias:</strong> ${order.bsBankBeneficiary.alias}</p>
            <p><strong>Banco:</strong> ${order.bsBankBeneficiary.bankName}</p>
            <p><strong>Número de cuenta:</strong> ${order.bsBankBeneficiary.accountNumber}</p>
            <p><strong>ID/RIF:</strong> ${order.bsBankBeneficiary.idOrTaxId}</p>
          </div>
        `
            : ""
        }
        
        ${
          order.zelleBeneficiary
            ? `
          <div style="margin: 20px 0;">
            <h3>Beneficiario Zelle</h3>
            <p><strong>Nombre:</strong> ${order.zelleBeneficiary.name}</p>
            <p><strong>Alias:</strong> ${order.zelleBeneficiary.alias}</p>
            <p><strong>Email:</strong> ${order.zelleBeneficiary.email}</p>
          </div>
        `
            : ""
        }
      </div>
    `

    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Orden de Retiro #${order.id}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; }
              h1, h3 { color: #333; }
              p { margin: 5px 0; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="ml-2">Cargando orden...</span>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || "Orden no encontrada"}</AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusColors = {
      HELD: "bg-yellow-100 text-yellow-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    }

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800"}>
        {status}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Orden de Retiro #{order.id}</h1>
              <p className="text-gray-600">{new Date(order.dateTime).toLocaleString("es-ES")}</p>
            </div>
          </div>
          <Button onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Información General */}
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium">Monto:</span>
                <span className="text-xl font-bold">${order.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Estado:</span>
                <StatusUpdateButton
                  orderId={order.id}
                  currentStatus={order.status}
                  onStatusUpdate={handleStatusUpdate}
                />
              </div>
              <div>
                <span className="font-medium">Comentario:</span>
                <p className="mt-1 text-gray-600">{order.comment || "Sin comentarios"}</p>
              </div>
              <div>
                <span className="font-medium">Información adicional:</span>
                <p className="mt-1 text-gray-600 text-sm">{order.additionalInfo}</p>
              </div>
            </CardContent>
          </Card>

          {/* Información del Cliente */}
          <Card>
            <CardHeader>
              <CardTitle>Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="font-medium">Nombre completo:</span>
                <p className="mt-1">
                  {order.userCustomer.firstName} {order.userCustomer.lastName}
                </p>
              </div>
              <div>
                <span className="font-medium">Usuario:</span>
                <p className="mt-1">{order.userCustomer.username}</p>
              </div>
              <div>
                <span className="font-medium">Número de cliente:</span>
                <p className="mt-1">{order.userCustomer.coreClientNumber}</p>
              </div>
              <div>
                <span className="font-medium">Estado:</span>
                <Badge variant="outline" className="ml-2">
                  {order.userCustomer.userStatus}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Beneficiario Wire */}
          {order.wireBeneficiary && (
            <Card>
              <CardHeader>
                <CardTitle>Beneficiario Wire</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="font-medium">Nombre:</span>
                  <p className="mt-1">
                    {order.wireBeneficiary.firstName} {order.wireBeneficiary.lastName}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Alias:</span>
                  <p className="mt-1">{order.wireBeneficiary.alias}</p>
                </div>
                <div>
                  <span className="font-medium">Número de cuenta:</span>
                  <p className="mt-1 font-mono">{order.wireBeneficiary.accountNumber}</p>
                </div>
                <div>
                  <span className="font-medium">Dirección:</span>
                  <p className="mt-1">{order.wireBeneficiary.beneficiaryAddress}</p>
                </div>
                <div>
                  <span className="font-medium">Banco intermediario:</span>
                  <Badge variant={order.wireBeneficiary.hasIntermediaryBank ? "default" : "secondary"}>
                    {order.wireBeneficiary.hasIntermediaryBank ? "Sí" : "No"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Beneficiario Banco Nacional */}
          {order.bsBankBeneficiary && (
            <Card>
              <CardHeader>
                <CardTitle>Beneficiario Banco Nacional</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="font-medium">Nombre:</span>
                  <p className="mt-1">{order.bsBankBeneficiary.beneficiaryName}</p>
                </div>
                <div>
                  <span className="font-medium">Alias:</span>
                  <p className="mt-1">{order.bsBankBeneficiary.alias}</p>
                </div>
                <div>
                  <span className="font-medium">Banco:</span>
                  <p className="mt-1">{order.bsBankBeneficiary.bankName}</p>
                </div>
                <div>
                  <span className="font-medium">Número de cuenta:</span>
                  <p className="mt-1 font-mono">{order.bsBankBeneficiary.accountNumber}</p>
                </div>
                <div>
                  <span className="font-medium">ID/RIF:</span>
                  <p className="mt-1">{order.bsBankBeneficiary.idOrTaxId}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Beneficiario Zelle */}
          {order.zelleBeneficiary && (
            <Card>
              <CardHeader>
                <CardTitle>Beneficiario Zelle</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="font-medium">Nombre:</span>
                  <p className="mt-1">{order.zelleBeneficiary.name}</p>
                </div>
                <div>
                  <span className="font-medium">Alias:</span>
                  <p className="mt-1">{order.zelleBeneficiary.alias}</p>
                </div>
                <div>
                  <span className="font-medium">Email:</span>
                  <p className="mt-1">{order.zelleBeneficiary.email}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
