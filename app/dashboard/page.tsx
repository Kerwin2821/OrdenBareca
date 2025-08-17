"use client"

import { useState, useEffect } from "react"
import type { WithdrawalOrder } from "@/types/withdrawal"
import { apiProxyService as apiService } from "@/lib/api-proxy"
import { Navbar } from "@/components/navbar"
import { OrderFilters, type FilterOptions } from "@/components/order-filters"
import { OrdersTable } from "@/components/orders-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, DollarSign, Users, Clock, CheckCircle, Printer, FileSpreadsheet } from "lucide-react"
import { Notification } from "@/components/notification"
import { PaginationControls } from "@/components/pagination-controls"
import { exportOrdersToExcel } from "@/lib/export-excel"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const [orders, setOrders] = useState<WithdrawalOrder[]>([]) // Órdenes de la página actual (sin filtrar localmente)
  const [filteredOrders, setFilteredOrders] = useState<WithdrawalOrder[]>([]) // Órdenes filtradas localmente
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notification, setNotification] = useState<{
    show: boolean
    message: string
    type: "success" | "error"
  }>({
    show: false,
    message: "",
    type: "success",
  })

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(20) // Revertido a 20 órdenes por página
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentFilters, setCurrentFilters] = useState<FilterOptions>({})

  useEffect(() => {
    loadOrders(currentPage, pageSize, currentFilters)
  }, [currentPage, pageSize, currentFilters])

  const loadOrders = async (page: number, size: number, filters: FilterOptions) => {
    try {
      setLoading(true)
      setError("")

      const data = await apiService.getWithdrawalOrders(page, size)
      setOrders(data.content) // Las órdenes de la página actual
      setTotalElements(data.totalElements)
      setTotalPages(data.totalPages)
      setCurrentPage(data.number)

      // Aplicar filtros localmente después de obtener la página
      let filtered = [...data.content]
      if (filters.status) {
        filtered = filtered.filter((order) => order.status === filters.status)
      }
      if (filters.customerName) {
        filtered = filtered.filter((order) =>
          `${order.userCustomer.firstName} ${order.userCustomer.lastName}`
            .toLowerCase()
            .includes(filters.customerName!.toLowerCase()),
        )
      }
      if (filters.minAmount) {
        filtered = filtered.filter((order) => order.amount >= filters.minAmount!)
      }
      if (filters.maxAmount) {
        filtered = filtered.filter((order) => order.amount <= filters.maxAmount!)
      }
      if (filters.dateFrom) {
        filtered = filtered.filter((order) => new Date(order.dateTime) >= new Date(filters.dateFrom!))
      }
      if (filters.dateTo) {
        filtered = filtered.filter((order) => new Date(order.dateTime) <= new Date(filters.dateTo!))
      }

      setFilteredOrders(filtered) // Esto es lo que se muestra en la tabla
      console.log(
        "Dashboard - Total Pages:",
        data.totalPages,
        "Current Page:",
        data.number,
        "Orders on page:",
        data.content.length,
      )
    } catch (err) {
      console.error("Error loading orders:", err)
      setError("Error al cargar las órdenes. Por favor, intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = (filters: FilterOptions) => {
    setCurrentFilters(filters)
    setCurrentPage(0) // Resetear a la primera página al aplicar nuevos filtros
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handlePrintSelected = (orderIds: number[]) => {
    const ordersToPrint = orders.filter((order) => orderIds.includes(order.id))

    const tableRowsHtml = ordersToPrint
      .map(
        (order) => `
      <tr>
        <td>${order.id}</td>
        <td>${new Date(order.dateTime).toLocaleDateString("es-ES", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })}</td>
        <td>${order.userCustomer.firstName} ${order.userCustomer.lastName}</td>
        <td>$${order.amount.toFixed(2)}</td>
        <td>${order.status}</td>
        <td>${
          order.wireBeneficiary?.alias || order.bsBankBeneficiary?.alias || order.zelleBeneficiary?.alias || "N/A"
        }</td>
        <td>${order.withdrawalType || "N/A"}</td>
      </tr>
    `,
      )
      .join("")

    const printContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1 style="color: #FF6600;">Órdenes de Retiro Seleccionadas</h1>
        <table style="width:100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr style="background-color: #FF6600; color: white;">
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">ID</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Fecha</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Cliente</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Monto</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Estado</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Beneficiario</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Tipo</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    `

    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Órdenes de Retiro</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; }
              h1 { color: #FF6600; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { padding: 8px; border: 1px solid #ddd; text-align: left; }
              th { background-color: #FF6600; color: white; }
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

  const handlePrintAll = () => {
    handlePrintSelected(filteredOrders.map((order) => order.id))
  }

  const handleExportExcel = () => {
    exportOrdersToExcel(filteredOrders)
    setNotification({
      show: true,
      message: "Órdenes exportadas a Excel exitosamente!",
      type: "success",
    })
  }

  const getStats = () => {
    const totalAmount = filteredOrders.reduce((sum, order) => sum + order.amount, 0)
    const heldOrders = filteredOrders.filter((order) => order.status === "HELD").length
    const processedOrders = filteredOrders.filter((order) => order.status === "PROCESSED").length
    const uniqueCustomers = new Set(filteredOrders.map((order) => order.userCustomer.id)).size

    return { totalAmount, heldOrders, approvedOrders: processedOrders, uniqueCustomers }
  }

  const stats = getStats()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-seguro-orange" />
          <span className="ml-2 text-gray-600">Cargando órdenes...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard - Portal de Operadores</h1>
          <p className="text-gray-600">Gestión de órdenes de retiro</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalAmount.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clientes Únicos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueCustomers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Espera</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.heldOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approvedOrders}</div>
            </CardContent>
          </Card>
        </div>

        <OrderFilters onFilter={handleFilter} />

        <div className="flex justify-end space-x-2 mb-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Printer className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handlePrintAll}>
                <Printer className="w-4 h-4 mr-2" /> Imprimir Todas (Tabla)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportExcel}>
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Exportar a Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <OrdersTable
          orders={filteredOrders} // Usar filteredOrders para la tabla
          onPrintSelected={handlePrintSelected}
          onOrderUpdate={() => loadOrders(currentPage, pageSize, currentFilters)}
        />

        {totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
          </div>
        )}
      </div>

      <Notification
        message={notification.message}
        type={notification.type}
        show={notification.show}
        onClose={() => setNotification({ ...notification, show: false })}
      />
    </div>
  )
}
