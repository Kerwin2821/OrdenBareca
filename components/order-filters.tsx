"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Filter } from "lucide-react"

interface OrderFiltersProps {
  onFilter: (filters: FilterOptions) => void
}

export interface FilterOptions {
  status?: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED" // Actualizado
  dateFrom?: string
  dateTo?: string
  minAmount?: number
  maxAmount?: number
  customerName?: string
}

export function OrderFilters({ onFilter }: OrderFiltersProps) {
  const [filters, setFilters] = useState<FilterOptions>({})
  const [showFilters, setShowFilters] = useState(false)

  const handleFilterChange = (key: keyof FilterOptions, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const applyFilters = () => {
    onFilter(filters)
  }

  const clearFilters = () => {
    setFilters({})
    onFilter({})
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filtros</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-4 h-4 mr-2" />
            {showFilters ? "Ocultar" : "Mostrar"} Filtros
          </Button>
        </div>
      </CardHeader>

      {showFilters && (
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select
                onValueChange={(value: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED") =>
                  handleFilterChange("status", value)
                }
                value={filters.status || ""}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HELD">Por procesar</SelectItem>
                  <SelectItem value="PROCESSED">Aprobada</SelectItem>
                  <SelectItem value="IN_PROGRESS">En progreso</SelectItem>
                  <SelectItem value="REJECTED">Rechazada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerName">Nombre del Cliente</Label>
              <Input
                id="customerName"
                placeholder="Buscar por nombre"
                value={filters.customerName || ""}
                onChange={(e) => handleFilterChange("customerName", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minAmount">Monto Mínimo</Label>
              <Input
                id="minAmount"
                type="number"
                placeholder="0.00"
                value={filters.minAmount || ""}
                onChange={(e) => handleFilterChange("minAmount", Number.parseFloat(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxAmount">Monto Máximo</Label>
              <Input
                id="maxAmount"
                type="number"
                placeholder="0.00"
                value={filters.maxAmount || ""}
                onChange={(e) => handleFilterChange("maxAmount", Number.parseFloat(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateFrom">Fecha Desde</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom || ""}
                onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateTo">Fecha Hasta</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo || ""}
                onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              />
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={applyFilters}>
              <Search className="w-4 h-4 mr-2" />
              Aplicar Filtros
            </Button>
            <Button variant="outline" onClick={clearFilters}>
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
