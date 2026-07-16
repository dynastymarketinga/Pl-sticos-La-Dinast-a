import { useState } from "react"
import { Info, Package, Plus, Recycle, Truck, History } from "lucide-react"
import { Link } from "react-router-dom"

import { SubproductTable } from "@/features/production-subproducts/components/SubproductTable"
import { SubproductMovementTable } from "@/features/production-subproducts/components/SubproductMovementTable"
import {
  buildInventoryExport,
  SubproductExportBar,
} from "@/features/production-subproducts/components/SubproductExportBar"
import { useBolsonesInventory } from "@/features/production-subproducts/hooks/useBolsonesInventory"
import { fetchBolsonesMovements, BolsonMovement } from "@/features/production-subproducts/api"
import { BOLSONES_LABELS, SUBPRODUCTS_LABELS } from "@/features/production-subproducts/labels"
import { FormSectionCard } from "@/features/production/shared/FormSectionCard"
import { PageShell } from "@/shared/catalog/PageShell"
import { LabeledField } from "@/shared/catalog/LabeledField"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"

function workOrderQuery(filterWorkOrderId: number | null) {
  return filterWorkOrderId ? `?work_order_id=${filterWorkOrderId}` : ""
}

export function BolsonesInventoryPage() {
  const {
    filterWorkOrderId,
    items,
    loading,
    shippingKey,
    ship,
    entryMeasure,
    setEntryMeasure,
    entryKg,
    setEntryKg,
    entryNotes,
    setEntryNotes,
    entrySaving,
    registerEntry,
  } = useBolsonesInventory()

  const [kgByKey, setKgByKey] = useState<Record<string, string>>({})
  const [reasonByKey, setReasonByKey] = useState<Record<string, string>>({})
  const [viewMode, setViewMode] = useState<'pending' | 'movements'>('pending')
  const [movements, setMovements] = useState<BolsonMovement[]>([])
  
  // 🔥 NUEVOS ESTADOS PARA LOS FILTROS DE MOVIMIENTOS
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [moveType, setMoveType] = useState<"ALL" | "ENTRADA" | "SALIDA">("ALL")
  
  const query = workOrderQuery(filterWorkOrderId)
  const exportData = buildInventoryExport(items, { stockByMeasure: true })

  // Limpieza general de exportación
  const cleanedExportRows = exportData.rows.map((row) =>
    row.map((cell) => {
      if (typeof cell === "string" && /^\d+\.\d+$/.test(cell)) {
        return Math.round(Number(cell)).toString();
      }
      return cell;
    })
  );

  const loadMovements = async () => {
    const data = await fetchBolsonesMovements(filterWorkOrderId)
    setMovements(data)
    setViewMode('movements')
  }

  // 🔥 LÓGICA QUE FILTRA LOS MOVIMIENTOS EN TIEMPO REAL
  const filteredMovements = movements.filter((m) => {
    let match = true;
    if (moveType !== "ALL" && m.type !== moveType) match = false;
    if (dateFrom && new Date(m.created_at) < new Date(`${dateFrom}T00:00:00`)) match = false;
    if (dateTo && new Date(m.created_at) > new Date(`${dateTo}T23:59:59`)) match = false;
    return match;
  });

  return (
    <PageShell
      title={BOLSONES_LABELS.title}
      subtitle={BOLSONES_LABELS.subtitle}
      subtitleIcon={Package}
      icon={Package}
      action={
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/inventario-desperdicio${query}`}>
              <Recycle className="h-3.5 w-3.5" aria-hidden />
              {BOLSONES_LABELS.linkDesperdicio}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={`/despacho${query}`}>
              <Truck className="h-3.5 w-3.5" aria-hidden />
              {SUBPRODUCTS_LABELS.goToDispatch}
            </Link>
          </Button>
        </div>
      }
    >
      <div className="mx-auto mb-4 flex max-w-5xl items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3.5 text-sm text-amber-950 shadow-sm">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700">
          <Info className="h-4 w-4" aria-hidden />
        </span>
        <p className="font-medium">{BOLSONES_LABELS.helpFlow}</p>
      </div>

      <div className="mx-auto max-w-5xl space-y-4 pb-6">
        <FormSectionCard
          title={BOLSONES_LABELS.entryTitle}
          description={BOLSONES_LABELS.entryHint}
          action={
            <Button type="button" size="sm" disabled={entrySaving} onClick={() => void registerEntry()}>
              <Plus className="h-3.5 w-3.5" aria-hidden />
              {entrySaving ? BOLSONES_LABELS.entrySaving : BOLSONES_LABELS.entrySave}
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <LabeledField htmlFor="bolsones-entry-measure" label={BOLSONES_LABELS.entryMeasure}>
              <Input
                id="bolsones-entry-measure"
                placeholder={BOLSONES_LABELS.entryMeasurePlaceholder}
                value={entryMeasure}
                disabled={entrySaving}
                onChange={(e) => setEntryMeasure(e.target.value)}
              />
            </LabeledField>
            <LabeledField htmlFor="bolsones-entry-kg" label="Unidades (Bolsones)"> 
              <Input
                id="bolsones-entry-kg"
                inputMode="numeric"
                value={entryKg}
                disabled={entrySaving}
                onChange={(e) => setEntryKg(e.target.value)}
                placeholder="Ej: 5000"
              />
            </LabeledField>
            <LabeledField htmlFor="bolsones-entry-notes" label={BOLSONES_LABELS.entryNotes}>
              <Input
                id="bolsones-entry-notes"
                value={entryNotes}
                disabled={entrySaving}
                onChange={(e) => setEntryNotes(e.target.value)}
              />
            </LabeledField>
          </div>
        </FormSectionCard>

        <FormSectionCard 
          title={viewMode === 'pending' ? BOLSONES_LABELS.title : "Historial de Movimientos"} 
          description={viewMode === 'pending' ? SUBPRODUCTS_LABELS.shipSteps : "Registro detallado 1 a 1"}
          action={
            <div className="flex gap-2">
              <Button variant={viewMode === 'pending' ? "default" : "outline"} size="sm" onClick={() => setViewMode('pending')}>
                Stock Actual
              </Button>
              <Button variant={viewMode === 'movements' ? "default" : "outline"} size="sm" onClick={loadMovements}>
                <History className="h-3.5 w-3.5 mr-2" />
                Ver Movimientos
              </Button>
            </div>
          }
        >
          {loading ? (
            <p className="text-sm text-slate-500">Cargando…</p>
          ) : viewMode === 'pending' ? (
            <>
              <SubproductExportBar
                title={BOLSONES_LABELS.title}
                slug="inventario-bolsones"
                headers={exportData.headers}
                rows={cleanedExportRows}
              />
              <SubproductTable
                isUnits={true}
                stockByMeasure={false}
                rows={items.map((item) => ({
                  key: item.item_key,
                  order: item.work_order_id ? `OP-${item.work_order_id}` : "Entrada Manual",
                  client: item.measure || "—",
                  detail: item.notes || null,
                  // 🔥 AQUÍ TAMBIÉN MATAMOS LOS .000 DEL INVENTARIO ACTUAL
                  produced: Math.round(Number(item.produced_kg || 0)).toString(),
                  dispatched: Math.round(Number(item.dispatched_kg || 0)).toString(),
                  pending: Math.round(Number(item.pending_kg || 0)).toString(),
                  created_at: item.created_at,
                }))}
                kgByKey={kgByKey}
                reasonByKey={reasonByKey}
                shippingKey={shippingKey}
                onKgChange={(key, value) => setKgByKey((prev) => ({ ...prev, [key]: value }))}
                onReasonChange={(key, value) => setReasonByKey((prev) => ({ ...prev, [key]: value }))}
                onShip={(row) => {
                  const originalItem = items.find(i => i.item_key === row.key);
                  if (originalItem) {
                    const itemToShip = { ...originalItem, key: originalItem.item_key };
                    void ship(itemToShip, kgByKey[row.key] ?? "", reasonByKey[row.key]).then((ok) => {
                      if (ok) {
                        setKgByKey((prev) => ({ ...prev, [row.key]: "" }))
                        setReasonByKey((prev) => ({ ...prev, [row.key]: "" }))
                      }
                    })
                  }
                }}
              />
            </>
          ) : (
            <div className="space-y-4">
              {/* 🔥 BARRA DE FILTROS AGREGADA */}
              <div className="grid gap-4 sm:grid-cols-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <LabeledField htmlFor="filter-from" label="Desde la fecha">
                  <Input
                    id="filter-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </LabeledField>
                <LabeledField htmlFor="filter-to" label="Hasta la fecha">
                  <Input
                    id="filter-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </LabeledField>
                <LabeledField htmlFor="filter-type" label="Tipo de movimiento">
                  <select
                    id="filter-type"
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    value={moveType}
                    onChange={(e) => setMoveType(e.target.value as any)}
                  >
                    <option value="ALL">Todos los movimientos</option>
                    <option value="ENTRADA">Solo Entradas</option>
                    <option value="SALIDA">Solo Salidas</option>
                  </select>
                </LabeledField>
              </div>

              {/* TABLA CON LOS DATOS FILTRADOS */}
              <SubproductMovementTable movements={filteredMovements} />
            </div>
          )}
        </FormSectionCard>
      </div>
    </PageShell>
  )
}