"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Code, Database, Shield, Printer, Filter, Eye } from "lucide-react"

export default function DocumentationPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Documentación</h1>
          <p className="text-gray-600">Guía completa del sistema de gestión de órdenes de retiro</p>
        </div>

        <div className="space-y-6">
          {/* Introducción */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Introducción
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Este sistema permite gestionar órdenes de retiro de manera eficiente, proporcionando una interfaz
                intuitiva para visualizar, filtrar e imprimir órdenes de retiro procesadas por el backend JHipster.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Características principales:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Autenticación segura con JWT</li>
                  <li>Dashboard con estadísticas en tiempo real</li>
                  <li>Filtros avanzados para búsqueda de órdenes</li>
                  <li>Vista detallada de cada orden</li>
                  <li>Funcionalidad de impresión individual y por lotes</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* API Endpoints */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Code className="w-5 h-5 mr-2" />
                Endpoints de la API
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="border-l-4 border-green-500 pl-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className="bg-green-100 text-green-800">
                      POST
                    </Badge>
                    <code className="text-sm">/api/authenticate</code>
                  </div>
                  <p className="text-sm text-gray-600">
                    Autenticación de usuario. Retorna un token JWT para usar en las siguientes peticiones.
                  </p>
                  <div className="mt-2 bg-gray-100 p-2 rounded text-xs">
                    <strong>Body:</strong> {`{ "username": "admin", "password": "admin", "rememberMe": false }`}
                  </div>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                      GET
                    </Badge>
                    <code className="text-sm">/api/withdrawal-orders</code>
                  </div>
                  <p className="text-sm text-gray-600">
                    Obtiene la lista de todas las órdenes de retiro con paginación y ordenamiento.
                  </p>
                  <div className="mt-2 bg-gray-100 p-2 rounded text-xs">
                    <strong>Headers:</strong> Authorization: Bearer {`{token}`}
                  </div>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                      GET
                    </Badge>
                    <code className="text-sm">/api/withdrawal-orders/{`{id}`}</code>
                  </div>
                  <p className="text-sm text-gray-600">Obtiene los detalles de una orden específica por su ID.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Funcionalidades */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Funcionalidades del Sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Filter className="w-4 h-4 mr-2 text-blue-500" />
                    <h4 className="font-semibold">Filtros Avanzados</h4>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Filtrar por estado (HELD, APPROVED, REJECTED)</li>
                    <li>• Buscar por nombre de cliente</li>
                    <li>• Filtrar por rango de montos</li>
                    <li>• Filtrar por rango de fechas</li>
                  </ul>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Eye className="w-4 h-4 mr-2 text-green-500" />
                    <h4 className="font-semibold">Vista Detallada</h4>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Información completa de la orden</li>
                    <li>• Datos del cliente</li>
                    <li>• Detalles del beneficiario</li>
                    <li>• Historial de transacciones</li>
                  </ul>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Printer className="w-4 h-4 mr-2 text-purple-500" />
                    <h4 className="font-semibold">Impresión</h4>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Imprimir órdenes individuales</li>
                    <li>• Imprimir múltiples órdenes seleccionadas</li>
                    <li>• Formato optimizado para impresión</li>
                    <li>• Incluye toda la información relevante</li>
                  </ul>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Database className="w-4 h-4 mr-2 text-orange-500" />
                    <h4 className="font-semibold">Dashboard</h4>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Estadísticas en tiempo real</li>
                    <li>• Monto total de órdenes</li>
                    <li>• Número de clientes únicos</li>
                    <li>• Conteo por estado de órdenes</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configuración */}
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Variables de Entorno</h4>
                <p className="text-sm text-gray-600 mb-3">
                  El sistema utiliza las siguientes variables de entorno configuradas en el archivo{" "}
                  <code>.env.local</code>:
                </p>
                <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm">
                  <div>NEXT_PUBLIC_API_BASE_URL=https://core.guiaseguro.com:6001</div>
                  <div>NEXT_PUBLIC_API_USERNAME=admin</div>
                  <div>NEXT_PUBLIC_API_PASSWORD=admin</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Estructura de Datos</h4>
                <p className="text-sm text-gray-600 mb-3">Las órdenes de retiro contienen la siguiente información:</p>
                <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                  <li>
                    <strong>Información básica:</strong> ID, fecha, monto, estado, comentarios
                  </li>
                  <li>
                    <strong>Cliente:</strong> Nombre, usuario, número de cliente, estado
                  </li>
                  <li>
                    <strong>Beneficiarios:</strong> Wire, Banco Nacional, Zelle, P2P
                  </li>
                  <li>
                    <strong>Metadatos:</strong> Información adicional, tipo de retiro
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Guía de Uso */}
          <Card>
            <CardHeader>
              <CardTitle>Guía de Uso</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">1. Inicio de Sesión</h4>
                  <p className="text-sm text-gray-600">
                    Ingresa tus credenciales en la página de login. El sistema se conectará automáticamente al backend
                    JHipster y obtendrá un token de autenticación.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">2. Dashboard Principal</h4>
                  <p className="text-sm text-gray-600">
                    Una vez autenticado, verás el dashboard con estadísticas generales y la lista completa de órdenes de
                    retiro.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3. Filtrado de Órdenes</h4>
                  <p className="text-sm text-gray-600">
                    Utiliza los filtros disponibles para encontrar órdenes específicas por estado, cliente, monto o
                    fecha.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">4. Vista de Detalle</h4>
                  <p className="text-sm text-gray-600">
                    Haz clic en el ícono de ojo para ver todos los detalles de una orden, incluyendo información del
                    cliente y beneficiario.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">5. Impresión</h4>
                  <p className="text-sm text-gray-600">
                    Puedes imprimir órdenes individuales desde la vista de detalle o seleccionar múltiples órdenes desde
                    la tabla principal para impresión en lote.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
