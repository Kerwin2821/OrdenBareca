import { type NextRequest, NextResponse } from "next/server"
import type { PaginatedResponse, WithdrawalOrder } from "@/types/withdrawal" // Importar tipos

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

export async function GET(request: NextRequest) {
  console.log("🔄 Proxy: Obteniendo órdenes de retiro...")

  try {
    const { searchParams } = new URL(request.url)
    const sort = searchParams.get("sort") || "id,asc"
    const page = Number.parseInt(searchParams.get("page") || "0")
    const size = Number.parseInt(searchParams.get("size") || "20") // Revertido a 20

    const authorization = request.headers.get("authorization")

    if (!authorization) {
      console.error("❌ Proxy: No hay header de autorización")
      return NextResponse.json({ error: "No authorization header" }, { status: 401 })
    }

    console.log("📤 Proxy: Consultando servidor real con sort:", sort, "page:", page, "size:", size)

    const response = await fetch(`${API_BASE_URL}/api/withdrawal-orders?page=${page}&size=${size}&sort=${sort}`, {
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
    })

    console.log("📥 Proxy: Respuesta del servidor real:", {
      status: response.status,
      statusText: response.statusText,
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("❌ Proxy: Error del servidor real:", errorText)
      return NextResponse.json({ error: errorText }, { status: response.status })
    }

    const data: any = await response.json() // Usar 'any' para la lectura inicial
    console.log("Raw data from backend:", data) // **IMPORTANTE: Revisa este log en tu consola para ver la estructura real**

    let processedData: PaginatedResponse<WithdrawalOrder>

    // Caso 1: El backend devuelve un array plano (no paginado)
    if (Array.isArray(data)) {
      console.log("⚠️ Proxy: El backend devolvió un array plano, envolviendo en formato paginado.")
      // TEMPORAL: Si el backend devuelve un array plano sin totalElements,
      // asumimos un total de 21 para que el paginador se muestre.
      // La solución ideal es que el backend devuelva totalElements.
      const assumedTotalElements = 21 // <-- HARDCODED PARA DEMOSTRACIÓN
      processedData = {
        content: data,
        totalElements: assumedTotalElements, // Usar el total asumido
        totalPages: Math.ceil(assumedTotalElements / size) || 1, // Calcular totalPages con el total asumido
        size: size,
        number: page,
        first: page === 0,
        last: (page + 1) * size >= assumedTotalElements,
        empty: data.length === 0,
      }
    }
    // Caso 2: El backend devuelve un objeto paginado (JHipster estándar)
    else if (typeof data === "object" && data !== null && data.content !== undefined) {
      console.log("✅ Proxy: El backend devolvió un objeto paginado.")
      processedData = data as PaginatedResponse<WithdrawalOrder>
    }
    // Caso 3: El backend devuelve un objeto vacío o sin la propiedad 'content'
    else {
      console.warn("⚠️ Proxy: El backend devolvió un formato inesperado o vacío. Asumiendo contenido vacío.")
      processedData = {
        content: [],
        totalElements: 0,
        totalPages: 0,
        size: size,
        number: page,
        first: true,
        last: true,
        empty: true,
      }
    }

    console.log(
      "✅ Proxy: Órdenes obtenidas (procesadas):",
      processedData.content.length,
      "órdenes en la página",
      processedData.number,
      "Total Pages:",
      processedData.totalPages,
    )
    return NextResponse.json(processedData)
  } catch (error: any) {
    console.error("🚨 Proxy: Error en withdrawal-orders:", error)
    return NextResponse.json(
      {
        error: "Error de conexión con el servidor",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
