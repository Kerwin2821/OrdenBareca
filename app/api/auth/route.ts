import { type NextRequest, NextResponse } from "next/server"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

export async function POST(request: NextRequest) {
  console.log("🔄 Proxy: Procesando autenticación...")

  try {
    const body = await request.json()
    console.log("📤 Proxy: Enviando al servidor real:", { username: body.username })

    const response = await fetch(`${API_BASE_URL}/api/authenticate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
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

    const data = await response.json()
    console.log("✅ Proxy: Autenticación exitosa")
    return NextResponse.json(data)
  } catch (error: any) {
    console.error("🚨 Proxy: Error de conexión:", error)

    // Proporcionar información más detallada del error
    let errorMessage = "Error de conexión con el servidor"
    if (error.code === "ENOTFOUND") {
      errorMessage = "No se puede resolver el nombre del servidor"
    } else if (error.code === "ECONNREFUSED") {
      errorMessage = "Conexión rechazada por el servidor"
    } else if (error.code === "ETIMEDOUT") {
      errorMessage = "Timeout de conexión"
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error.message,
        code: error.code,
      },
      { status: 500 },
    )
  }
}
