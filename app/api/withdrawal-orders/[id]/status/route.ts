import { type NextRequest, NextResponse } from "next/server"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  console.log("🔄 Proxy: Actualizando estado de orden:", params.id)

  try {
    const authorization = request.headers.get("authorization")
    const { status } = await request.json()

    if (!authorization) {
      console.error("❌ Proxy: No hay header de autorización")
      return NextResponse.json({ error: "No authorization header" }, { status: 401 })
    }

    console.log("📤 Proxy: Actualizando estado a:", status)

    // Primero obtener la orden actual
    const getResponse = await fetch(`${API_BASE_URL}/api/withdrawal-orders/${params.id}`, {
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
    })

    if (!getResponse.ok) {
      const errorText = await getResponse.text()
      return NextResponse.json({ error: errorText }, { status: getResponse.status })
    }

    const currentOrder = await getResponse.json()

    // Actualizar solo el estado
    const updatedOrder = {
      ...currentOrder,
      status: status,
    }

    // Enviar la orden actualizada
    const response = await fetch(`${API_BASE_URL}/api/withdrawal-orders/${params.id}`, {
      method: "PUT",
      headers: {
        Authorization: authorization,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(updatedOrder),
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
    console.log("✅ Proxy: Estado actualizado exitosamente")
    return NextResponse.json(data)
  } catch (error: any) {
    console.error("🚨 Proxy: Error en actualización de estado:", error)
    return NextResponse.json(
      {
        error: "Error de conexión con el servidor",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
