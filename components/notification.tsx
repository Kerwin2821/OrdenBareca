"use client"

import { useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, XCircle, X } from "lucide-react"

interface NotificationProps {
  message: string
  type: "success" | "error"
  show: boolean
  onClose: () => void
}

export function Notification({ message, type, show, onClose }: NotificationProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose()
      }, 4000) // Auto-close after 4 seconds

      return () => clearTimeout(timer)
    }
  }, [show, onClose])

  if (!show) return null

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm animate-in slide-in-from-right">
      <Alert className={`${type === "success" ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {type === "success" ? (
              <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 mr-2" />
            )}
            <AlertDescription className={type === "success" ? "text-green-800" : "text-red-800"}>
              {message}
            </AlertDescription>
          </div>
          <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      </Alert>
    </div>
  )
}
