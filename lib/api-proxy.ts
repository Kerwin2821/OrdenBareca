import type { WithdrawalOrder, AuthResponse, PaginatedResponse } from "@/types/withdrawal"

class ApiProxyService {
  private token: string | null = null

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  async authenticate(username: string, password: string): Promise<string> {
    console.log("🔐 Usando proxy local para autenticación")

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          rememberMe: false,
        }),
      })

      console.log("📥 Respuesta del proxy:", {
        status: response.status,
        statusText: response.statusText,
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error("❌ Error del proxy:", errorData)
        throw new Error(`Authentication failed: ${response.status} ${response.statusText} - ${errorData.error}`)
      }

      const data: AuthResponse = await response.json()
      console.log("✅ Token recibido del proxy:", data.id_token ? "Sí" : "No")

      this.token = data.id_token

      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", this.token)
        console.log("💾 Token guardado en localStorage")
      }

      return this.token
    } catch (error: any) {
      console.error("🚨 Error en authenticate (proxy):", error)
      throw error
    }
  }

  // Modificado para soportar paginación
  async getWithdrawalOrders(page = 0, size = 10, sort = "id,asc"): Promise<PaginatedResponse<WithdrawalOrder>> {
    if (!this.token) {
      throw new Error("No authentication token")
    }

    console.log("📋 Obteniendo órdenes via proxy con paginación...")

    try {
      const response = await fetch(`/api/withdrawal-orders?page=${page}&size=${size}&sort=${sort}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/json",
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to fetch withdrawal orders: ${response.status} - ${errorData.error}`)
      }

      const data: PaginatedResponse<WithdrawalOrder> = await response.json()
      console.log("✅ Órdenes obtenidas via proxy:", data.content.length, "órdenes en la página", data.number)
      return data
    } catch (error) {
      console.error("🚨 Error en getWithdrawalOrders (proxy):", error)
      throw error
    }
  }

  async getWithdrawalOrder(id: number): Promise<WithdrawalOrder> {
    if (!this.token) {
      throw new Error("No authentication token")
    }

    console.log("📄 Obteniendo orden via proxy:", id)

    try {
      const response = await fetch(`/api/withdrawal-orders/${id}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/json",
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to fetch withdrawal order: ${response.status} - ${errorData.error}`)
      }

      const data = await response.json()
      console.log("✅ Orden obtenida via proxy:", data.id)
      return data
    } catch (error) {
      console.error("🚨 Error en getWithdrawalOrder (proxy):", error)
      throw error
    }
  }

  async updateOrderStatus(
    id: number,
    status: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED",
  ): Promise<WithdrawalOrder> {
    if (!this.token) {
      throw new Error("No authentication token")
    }

    console.log("🔄 Actualizando estado de orden:", id, "a", status)

    try {
      const response = await fetch(`/api/withdrawal-orders/${id}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to update order status: ${response.status} - ${errorData.error}`)
      }

      const data = await response.json()
      console.log("✅ Estado actualizado exitosamente:", data.id)
      return data
    } catch (error) {
      console.error("🚨 Error en updateOrderStatus:", error)
      throw error
    }
  }

  logout() {
    console.log("🚪 Cerrando sesión...")
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  isAuthenticated(): boolean {
    const authenticated = !!this.token
    console.log("🔍 ¿Está autenticado?", authenticated)
    return authenticated
  }
}

export const apiProxyService = new ApiProxyService()
