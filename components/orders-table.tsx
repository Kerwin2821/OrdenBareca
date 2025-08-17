"use client"

import { useState } from "react"
import type { WithdrawalOrder } from "@/types/withdrawal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, Printer } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"
import { StatusUpdateButton } from "@/components/status-update-button"
import { apiProxyService } from "@/lib/api-proxy"

interface OrdersTableProps {
  orders: WithdrawalOrder[]
  onPrintSelected: (orderIds: number[]) => void
  onOrderUpdate?: () => void // Nueva prop
}

export function OrdersTable({ orders, onPrintSelected, onOrderUpdate }: OrdersTableProps) {
  const [selectedOrders, setSelectedOrders] = useState<number[]>([])

  const handleSelectOrder = (orderId: number, checked: boolean) => {
    if (checked) {
      setSelectedOrders([...selectedOrders, orderId])
    } else {
      setSelectedOrders(selectedOrders.filter((id) => id !== orderId))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedOrders(orders.map((order) => order.id))
    } else {
      setSelectedOrders([])
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await apiProxyService.updateOrderStatus(orderId, newStatus)
      console.log("✅ Estado actualizado exitosamente")
      // Llamar al callback para refrescar la lista
      if (onOrderUpdate) {
        onOrderUpdate()
      }
    } catch (error) {
      console.error("❌ Error al actualizar estado:", error)
      alert("Error al actualizar el estado de la orden. Por favor, intenta de nuevo.")
    }
  }

  const getBeneficiaryInfo = (order: WithdrawalOrder) => {
    if (order.wireBeneficiary) {
      return `Wire: ${order.wireBeneficiary.firstName} ${order.wireBeneficiary.lastName}`
    }
    if (order.bsBankBeneficiary) {
      return `Bank: ${order.bsBankBeneficiary.beneficiaryName}`
    }
    if (order.zelleBeneficiary) {
      return `Zelle: ${order.zelleBeneficiary.name}`
    }
    return "N/A"
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Órdenes de Retiro ({orders.length})</CardTitle>
          {selectedOrders.length > 0 && (
            <Button onClick={() => onPrintSelected(selectedOrders)}>
              <Printer className="w-4 h-4 mr-2" />
              Imprimir Seleccionadas ({selectedOrders.length})
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">
                  <Checkbox
                    checked={selectedOrders.length === orders.length && orders.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">Fecha</th>
                <th className="text-left p-2">Cliente</th>
                <th className="text-left p-2">Monto</th>
                <th className="text-left p-2">Estado</th>
                <th className="text-left p-2">Beneficiario</th>
                <th className="text-left p-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">
                    <Checkbox
                      checked={selectedOrders.includes(order.id)}
                      onCheckedChange={(checked) => handleSelectOrder(order.id, checked as boolean)}
                    />
                  </td>
                  <td className="p-2 font-mono">{order.id}</td>
                  <td className="p-2">{formatDate(order.dateTime)}</td>
                  <td className="p-2">
                    {order.userCustomer.firstName} {order.userCustomer.lastName}
                  </td>
                  <td className="p-2 font-semibold">{formatAmount(order.amount)}</td>
                  <td className="p-2">
                    <StatusUpdateButton
                      orderId={order.id}
                      currentStatus={order.status}
                      onStatusUpdate={handleStatusUpdate}
                    />
                  </td>
                  <td className="p-2 text-sm">{getBeneficiaryInfo(order)}</td>
                  <td className="p-2">
                    <div className="flex space-x-2">
                      <Link href={`/dashboard/order/${order.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button size="sm" variant="outline" onClick={() => onPrintSelected([order.id])}>
                        <Printer className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
