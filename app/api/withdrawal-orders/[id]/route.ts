import { type NextRequest, NextResponse } from "next/server"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  console.log("🔄 Proxy: Obteniendo orden específica:", params.id)

  try {
    const authorization = request.headers.get("authorization")

    if (!authorization) {
      console.error("❌ Proxy: No hay header de autorización")
      return NextResponse.json({ error: "No authorization header" }, { status: 401 })
    }

    console.log("📤 Proxy: Consultando servidor real para orden:", params.id)

    const response = await fetch(`${API_BASE_URL}/api/withdrawal-orders/${params.id}`, {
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

    const data = await response.json()
    console.log("✅ Proxy: Orden obtenida:", data.id)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error("🚨 Proxy: Error en withdrawal-order:", error)
    return NextResponse.json(
      {
        error: "Error de conexión con el servidor",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
