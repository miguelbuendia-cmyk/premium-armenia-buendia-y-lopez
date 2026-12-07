"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useState, type CSSProperties } from "react"
import {
  Bath,
  BedDouble,
  BadgeDollarSign,
  CircleX,
  Home,
  ImageIcon,
  Layers3,
  Rotate3d,
  Ruler,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getTourByUnitNumber } from "@/lib/tours"
import { cn } from "@/lib/utils"
import type {
  TowerAExplorerData,
  TowerAInventoryUnit,
  TowerAUnitLayoutOption,
  TowerAUnitStatus,
} from "@/lib/tower-a-types"

type TowerAFloorExplorerProps = {
  data: TowerAExplorerData
  onClose: () => void
  initialFloor?: number | null
  initialUnitCode?: string | null
}

const statusLabels = {
  available: "Disponible",
  reserved: "Reservada",
  sold: "Vendida",
  unknown: "Sin estado",
} satisfies Record<TowerAUnitStatus, string>

const statusLegendItems = [
  { status: "available", label: statusLabels.available },
  { status: "sold", label: statusLabels.sold },
] satisfies Array<{ status: TowerAUnitStatus; label: string }>

export function TowerAFloorExplorer({
  data,
  onClose,
  initialFloor: requestedFloor = null,
  initialUnitCode = null,
}: TowerAFloorExplorerProps) {
  const initialFloor =
    (requestedFloor !== null &&
    data.floors.some((floor) => floor.floor === requestedFloor)
      ? requestedFloor
      : null) ??
    data.floors.find((floor) => floor.image || floor.units.length)?.floor ??
    data.floors[0]?.floor ??
    3
  const [selectedFloor, setSelectedFloor] = useState(initialFloor)
  const [selectedUnitCode, setSelectedUnitCode] = useState<string | null>(
    initialUnitCode
  )

  const activeFloor =
    data.floors.find((floor) => floor.floor === selectedFloor) ?? data.floors[0]
  const selectedUnit =
    activeFloor?.units.find((unit) => unit.unitCode === selectedUnitCode) ?? null
  const markers = useMemo(() => {
    return new Map(
      (data.markerMap[selectedFloor] ?? []).map((marker) => [
        marker.unitNumber,
        marker,
      ])
    )
  }, [data.markerMap, selectedFloor])
  const unitsWithMarkers = activeFloor?.units.filter((unit) =>
    markers.has(unit.unitNumber)
  )
  const missingMarkerCount =
    (activeFloor?.units.length ?? 0) - (unitsWithMarkers?.length ?? 0)

  return (
    <section
      className="tower-a-explorer"
      aria-label="Explorador Torre A"
      role="dialog"
      aria-modal="true"
    >
      <div className="tower-a-explorer-toolbar">
        <div className="tower-a-explorer-heading">
          <Badge variant="secondary">Torre A</Badge>
          <h2>Plantas disponibles</h2>
        </div>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="tower-a-explorer-close"
          aria-label="Cerrar Torre A"
          onClick={onClose}
        >
          <CircleX />
        </Button>
      </div>

      <div className="tower-a-explorer-stage">
        <div className="tower-a-plan-shell">
          {activeFloor?.image ? (
            <div
              className="tower-a-plan-frame"
              style={{
                aspectRatio: `${activeFloor.image.width} / ${activeFloor.image.height}`,
              }}
            >
              <Image
                src={activeFloor.image.src}
                alt={activeFloor.image.alt}
                fill
                preload
                sizes="(max-width: 900px) 100vw, 82vw"
                className="tower-a-plan-image"
              />

              {unitsWithMarkers?.map((unit) => {
                const marker = markers.get(unit.unitNumber)
                if (!marker) {
                  return null
                }

                return (
                  <button
                    key={unit.unitCode}
                    type="button"
                    className={cn(
                      "tower-a-unit-marker",
                      `tower-a-unit-marker-${unit.status}`,
                      selectedUnit?.unitCode === unit.unitCode &&
                        "tower-a-unit-marker-active"
                    )}
                    style={{
                      left: `${marker.x * 100}%`,
                      top: `${marker.y * 100}%`,
                    }}
                    onClick={() => setSelectedUnitCode(unit.unitCode)}
                  >
                    <span className="tower-a-unit-status-dot" />
                    <span>{unit.unitCode}</span>
                    {unit.layoutOptions.length > 1 ? (
                      <span className="tower-a-pin-options">
                        {unit.layoutOptions.length} opciones
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="tower-a-plan-empty">
              <Layers3 />
              <span>Piso {selectedFloor}</span>
              <p>La planta de este piso aun no esta cargada.</p>
            </div>
          )}

          {missingMarkerCount > 0 ? (
            <p className="tower-a-plan-note">
              {missingMarkerCount} unidad(es) sin coordenadas manuales en este piso.
            </p>
          ) : null}
        </div>

        <aside className="tower-a-detail-panel">
          <Card className="tower-a-unit-card">
            <CardHeader>
              <CardTitle>Piso {selectedFloor}</CardTitle>
              <CardDescription>
                Selecciona una unidad sobre la planta para ver su informacion.
              </CardDescription>
            </CardHeader>
            <CardContent className="tower-a-floor-summary">
              <SummaryItem icon={Home} label="Unidades" value={activeFloor?.units.length ?? 0} />
              <SummaryItem
                icon={BadgeDollarSign}
                label="Disponibles"
                value={
                  activeFloor?.units.filter((unit) => unit.status === "available")
                    .length ?? 0
                }
              />
              <div className="tower-a-status-legend" aria-label="Leyenda de colores">
                <span className="tower-a-status-legend-title">Leyenda</span>
                <div className="tower-a-status-legend-items">
                  {statusLegendItems.map((item) => (
                    <span key={item.status} className="tower-a-status-legend-item">
                      <span
                        className={cn(
                          "tower-a-status-legend-dot",
                          `tower-a-status-legend-dot-${item.status}`
                        )}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {selectedUnit ? (
        <UnitDetailOverlay
          key={selectedUnit.unitCode}
          unit={selectedUnit}
          onClose={() => setSelectedUnitCode(null)}
        />
      ) : null}

      <nav className="tower-a-floor-rail" aria-label="Seleccionar piso">
        {data.floors
          .slice()
          .sort((left, right) => right.floor - left.floor)
          .map((floorPlan) => (
            <button
              key={floorPlan.floor}
              type="button"
              className={cn(
                "tower-a-floor-button",
                selectedFloor === floorPlan.floor && "tower-a-floor-button-active",
                !floorPlan.image && "tower-a-floor-button-missing"
              )}
              aria-pressed={selectedFloor === floorPlan.floor}
              onClick={() => {
                setSelectedFloor(floorPlan.floor)
                setSelectedUnitCode(null)
              }}
            >
              {floorPlan.floor}
            </button>
          ))}
      </nav>
    </section>
  )
}

function UnitDetailOverlay({
  unit,
  onClose,
}: {
  unit: TowerAInventoryUnit
  onClose: () => void
}) {
  // Los tours virtuales aplican a la planta tipo (pisos 2 en adelante), no al piso 1.
  const tour = unit.floor > 1 ? getTourByUnitNumber(unit.unitNumber) : null
  const layoutOptions = unit.layoutOptions
  const [activeLayoutId, setActiveLayoutId] = useState(layoutOptions[0]?.id ?? null)
  const activeLayoutIndex = Math.max(
    0,
    layoutOptions.findIndex((option) => option.id === activeLayoutId)
  )
  const activeLayout = layoutOptions[activeLayoutIndex] ?? null
  const hasLayoutChoice = layoutOptions.length > 1

  return (
    <div
      className="tower-a-unit-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Unidad ${unit.unitCode}`}
      onClick={onClose}
    >
      <Card
        className="tower-a-unit-card tower-a-unit-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <CardHeader className="tower-a-unit-modal-header">
          <div>
            <div className="tower-a-unit-card-badges">
              <Badge variant="secondary">{unit.unitCode}</Badge>
              <span className={cn("tower-a-status-chip", `tower-a-status-chip-${unit.status}`)}>
                {unit.statusLabel || statusLabels[unit.status]}
              </span>
            </div>
            <CardTitle>Unidad {unit.unitCode}</CardTitle>
          </div>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="tower-a-unit-modal-close"
            aria-label="Cerrar informacion de unidad"
            onClick={onClose}
          >
            <CircleX />
          </Button>
        </CardHeader>
        <CardContent
          className={cn(
            "tower-a-unit-detail-body tower-a-unit-modal-body",
            activeLayout && "tower-a-unit-modal-body-layouts"
          )}
        >
          {activeLayout ? (
            <LayoutRenderStack
              options={layoutOptions}
              activeId={activeLayout.id}
              label={
                hasLayoutChoice
                  ? `Tipo ${unit.unitNumber} · Opción ${activeLayoutIndex + 1} de ${layoutOptions.length}`
                  : `Tipo ${unit.unitNumber}`
              }
            />
          ) : unit.renderImage ? (
            <div
              className="tower-a-unit-render-frame"
              style={{
                aspectRatio: `${unit.renderImage.width} / ${unit.renderImage.height}`,
              }}
            >
              <Image
                src={unit.renderImage.src}
                alt={unit.renderImage.alt}
                fill
                sizes="(max-width: 900px) 100vw, 68vw"
                className="tower-a-unit-render-image"
              />
              <span className="tower-a-unit-render-label">
                Tipo {unit.unitNumber}
              </span>
            </div>
          ) : (
            <div className="tower-a-unit-render-slot">
              <ImageIcon />
              <span>Render individual pendiente</span>
            </div>
          )}

          <div className="tower-a-unit-modal-info">
            {activeLayout && hasLayoutChoice ? (
              <div className="tower-a-layout-picker">
                <div className="tower-a-layout-picker-head">
                  <span>Elige la distribución</span>
                  <span>{layoutOptions.length} opciones</span>
                </div>
                <div
                  className="tower-a-layout-options"
                  role="group"
                  aria-label="Distribuciones del apartamento"
                >
                  {layoutOptions.map((option, index) => (
                    <button
                      key={option.id}
                      type="button"
                      className={cn(
                        "tower-a-layout-option",
                        option.id === activeLayout.id && "tower-a-layout-option-active"
                      )}
                      aria-pressed={option.id === activeLayout.id}
                      onClick={() => setActiveLayoutId(option.id)}
                    >
                      <span className="tower-a-layout-option-thumb">
                        <Image
                          src={option.image.src}
                          alt=""
                          fill
                          sizes="8rem"
                          className="tower-a-layout-option-image"
                        />
                        <span className="tower-a-layout-option-number">{index + 1}</span>
                      </span>
                      <span className="tower-a-layout-option-label">{option.label}</span>
                    </button>
                  ))}
                </div>
                <p className="tower-a-layout-picker-description" aria-live="polite">
                  {activeLayout.description}
                </p>
              </div>
            ) : null}

            <div className="tower-a-unit-detail-grid">
              <SummaryItem
                icon={Ruler}
                label="Area"
                value={unit.totalArea ? `${formatNumber(unit.totalArea)} m2` : "N/D"}
              />
              <SummaryItem
                icon={BedDouble}
                label="Alcobas"
                value={activeLayout?.bedroomsLabel ?? unit.bedrooms ?? "N/D"}
              />
              <SummaryItem icon={Bath} label="Baños" value={unit.bathrooms ?? "N/D"} />
            </div>

            <div className="tower-a-unit-meta">
              <span>Listing ID</span>
              <strong>{unit.listingId || "N/D"}</strong>
            </div>

            {tour && (
              <Button asChild className="tower-a-unit-tour-button">
                <Link
                  href={`/tour/${tour.slug}?piso=${unit.floor}&unidad=${encodeURIComponent(unit.unitCode)}`}
                >
                  <Rotate3d />
                  Tour virtual 360°
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Renders de las distribuciones apilados. Al cambiar de opcion, la anterior se
// queda visible hasta que la nueva termina de cargar y luego entra encima.
function LayoutRenderStack({
  options,
  activeId,
  label,
}: {
  options: TowerAUnitLayoutOption[]
  activeId: string
  label: string
}) {
  const [mountedIds, setMountedIds] = useState<string[]>([activeId])
  const [loadedIds, setLoadedIds] = useState<ReadonlySet<string>>(() => new Set())
  const [shownId, setShownId] = useState(activeId)

  if (!mountedIds.includes(activeId)) {
    setMountedIds([...mountedIds, activeId])
  }
  const visibleId = loadedIds.has(activeId) ? activeId : shownId
  if (visibleId !== shownId) {
    setShownId(visibleId)
  }

  const markLoaded = (id: string) =>
    setLoadedIds((previous) => (previous.has(id) ? previous : new Set(previous).add(id)))
  const activeImage = (options.find((option) => option.id === activeId) ?? options[0]).image

  return (
    <div className="tower-a-layout-stage">
      <div
        className="tower-a-unit-render-frame tower-a-unit-render-frame-layout"
        style={
          {
            "--layout-ratio": activeImage.width / activeImage.height,
          } as CSSProperties
        }
      >
        {options
          .filter((option) => mountedIds.includes(option.id))
          .map((option) => (
            <Image
              key={option.id}
              src={option.image.src}
              alt={option.image.alt}
              fill
              sizes="(max-width: 900px) 100vw, 68vw"
              className={cn(
                "tower-a-unit-render-image tower-a-layout-render",
                option.id === visibleId && "tower-a-layout-render-visible"
              )}
              onLoad={() => markLoaded(option.id)}
              onError={() => markLoaded(option.id)}
            />
          ))}
        <span className="tower-a-unit-render-label">{label}</span>
      </div>
    </div>
  )
}

function SummaryItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Home
  label: string
  value: number | string
}) {
  return (
    <div className="tower-a-summary-item">
      <Icon />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 2,
  }).format(value)
}
