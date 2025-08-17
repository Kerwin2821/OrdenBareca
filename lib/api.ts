import type { WithdrawalOrder, AuthResponse } from "@/types/withdrawal"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

class ApiService {
  private token: string | null = null

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  async authenticate(username: string, password: string): Promise<string> {
    console.log("🔐 Intentando autenticar con:", { username, API_BASE_URL })

    try {
      const url = `${API_BASE_URL}/api/authenticate`
      console.log("📡 URL de autenticación:", url)

      const requestBody = {
        username,
        password,
        rememberMe: false,
      }
      console.log("📤 Enviando datos:", requestBody)

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          // Agregar headers para CORS
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
        // Agregar modo CORS
        mode: "cors",
        // Agregar credentials si es necesario
        credentials: "omit",
        body: JSON.stringify(requestBody),
      })

      console.log("📥 Respuesta del servidor:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("❌ Error de autenticación:", {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        })
        throw new Error(`Authentication failed: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data: AuthResponse = await response.json()
      console.log("✅ Autenticación exitosa, token recibido:", data.id_token ? "Sí" : "No")

      this.token = data.id_token

      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", this.token)
        console.log("💾 Token guardado en localStorage")
      }

      return this.token
    } catch (error: any) {
      console.error("🚨 Error en authenticate:", error)

      // Mejorar el mensaje de error basado en el tipo de error
      if (error.name === "TypeError" && error.message === "Failed to fetch") {
        throw new Error(
          "No se puede conectar al servidor. Posibles causas:\n" +
            "1. El servidor no está disponible\n" +
            "2. Problema de CORS\n" +
            "3. Certificado SSL inválido\n" +
            "4. URL incorrecta",
        )
      }

      throw error
    }
  }

  async getWithdrawalOrders(sort = "id,asc"): Promise<WithdrawalOrder[]> {
    if (!this.token) {
      throw new Error("No authentication token")
    }

    console.log("📋 Obteniendo órdenes de retiro...")

    try {
      const url = `${API_BASE_URL}/api/withdrawal-orders?sort=${sort}`
      console.log("📡 URL de órdenes:", url)

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/json",
        },
      })

      console.log("📥 Respuesta de órdenes:", {
        status: response.status,
        statusText: response.statusText,
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("❌ Error al obtener órdenes:", errorText)
        throw new Error(`Failed to fetch withdrawal orders: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("✅ Órdenes obtenidas:", data.length, "órdenes")
      return data
    } catch (error) {
      console.error("🚨 Error en getWithdrawalOrders:", error)
      throw error
    }
  }

  async getWithdrawalOrder(id: number): Promise<WithdrawalOrder> {
    if (!this.token) {
      throw new Error("No authentication token")
    }

    console.log("📄 Obteniendo orden:", id)

    try {
      const url = `${API_BASE_URL}/api/withdrawal-orders/${id}`
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/json",
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("❌ Error al obtener orden:", errorText)
        throw new Error(`Failed to fetch withdrawal order: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("✅ Orden obtenida:", data.id)
      return data
    } catch (error) {
      console.error("🚨 Error en getWithdrawalOrder:", error)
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

export const apiService = new ApiService()
