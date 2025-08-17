"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, XCircle, Loader2, Hourglass } from "lucide-react" // Importar Hourglass
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface StatusUpdateButtonProps {
  orderId: number
  currentStatus: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED" // Usar los tipos correctos
  onStatusUpdate: (orderId: number, newStatus: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED") => Promise<void>
}

export function StatusUpdateButton({ orderId, currentStatus, onStatusUpdate }: StatusUpdateButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleStatusUpdate = async (newStatus: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED") => {
    setLoading(true)
    try {
      await onStatusUpdate(orderId, newStatus)
    } catch (error) {
      console.error("Error al actualizar estado:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "HELD":
        return {
          text: "Por procesar",
          color: "bg-yellow-100 text-yellow-800",
          icon: <Clock className="w-4 h-4" />,
        }
      case "PROCESSED": // Cambiado de APPROVED a PROCESSED
        return {
          text: "Aprobada",
          color: "bg-green-100 text-green-800",
          icon: <CheckCircle className="w-4 h-4" />,
        }
      case "IN_PROGRESS": // Nuevo estado
        return {
          text: "En progreso",
          color: "bg-blue-100 text-blue-800",
          icon: <Hourglass className="w-4 h-4" />,
        }
      case "REJECTED":
        return {
          text: "Rechazada",
          color: "bg-red-100 text-red-800",
          icon: <XCircle className="w-4 h-4" />,
        }
      default:
        return {
          text: status,
          color: "bg-gray-100 text-gray-800",
          icon: null,
        }
    }
  }

  const statusDisplay = getStatusDisplay(currentStatus)

  // Si el estado es HELD, mostrar botón de aprobar
  if (currentStatus === "HELD") {
    return (
      <div className="flex items-center space-x-2">
        <Badge className={statusDisplay.color}>
          <div className="flex items-center space-x-1">
            {statusDisplay.icon}
            <span>{statusDisplay.text}</span>
          </div>
        </Badge>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="outline" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Aprobar
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Aprobación</AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro de que deseas aprobar la orden #{orderId}? Esta acción no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleStatusUpdate("PROCESSED")}>Aprobar Orden</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  // Para otros estados, solo mostrar el badge
  return (
    <Badge className={statusDisplay.color}>
      <div className="flex items-center space-x-1">
        {statusDisplay.icon}
        <span>{statusDisplay.text}</span>
      </div>
    </Badge>
  )
}
