import * as XLSX from "xlsx"
import type { WithdrawalOrder } from "@/types/withdrawal"

export function exportOrdersToExcel(orders: WithdrawalOrder[], filename = "ordenes_de_retiro") {
  const data = orders.map((order) => ({
    ID: order.id,
    Fecha: new Date(order.dateTime).toLocaleString("es-ES", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
    Cliente: `${order.userCustomer.firstName} ${order.userCustomer.lastName}`,
    Monto: order.amount,
    Estado: order.status,
    Comentario: order.comment || "N/A",
    "Información Adicional": order.additionalInfo,
    "Tipo de Retiro": order.withdrawalType || "N/A",
    "Beneficiario (Alias)":
      order.wireBeneficiary?.alias || order.bsBankBeneficiary?.alias || order.zelleBeneficiary?.alias || "N/A",
    "Beneficiario (Nombre)":
      order.wireBeneficiary?.firstName + " " + order.wireBeneficiary?.lastName ||
      order.bsBankBeneficiary?.beneficiaryName ||
      order.zelleBeneficiary?.name ||
      "N/A",
    "Beneficiario (Cuenta/Email)":
      order.wireBeneficiary?.accountNumber ||
      order.bsBankBeneficiary?.accountNumber ||
      order.zelleBeneficiary?.email ||
      "N/A",
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Órdenes de Retiro")

  // Generar el archivo Excel como un ArrayBuffer
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" })

  // Crear un Blob y un enlace de descarga para el navegador
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url) // Liberar el objeto URL
}
