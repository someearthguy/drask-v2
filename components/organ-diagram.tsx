"use client"

import { DIAGRAM_VIEW, GastroDiagramCanvas } from "@/components/gastro-diagram-canvas"
import {
  ORGAN_ACCENTS,
  type OrganContent,
  type OrganId,
} from "@/data/gastro-services"
import type { Dictionary, Locale } from "@/lib/translations"
import { cn } from "@/lib/utils"

type Side = "left" | "right"

type Callout = {
  side: Side
  /** Height of the label row, in the illustration's own coordinates. */
  row: number
  /** Point on the organ where the leader lands, in the illustration's coordinates. */
  target: { x: number; y: number }
}

/**
 * Labels sit in two columns either side of the figure, ordered top to bottom so no two
 * leaders cross. Rows are pinned in the illustration's coordinates so the layout holds for
 * any label length and in either language.
 */
const CALLOUTS: Record<OrganId, Callout> = {
  esophagus: { side: "left", row: 180, target: { x: 288, y: 189 } },
  liver: { side: "left", row: 346, target: { x: 214, y: 372 } },
  gallbladder: { side: "left", row: 470, target: { x: 250, y: 450 } },
  colon: { side: "left", row: 636, target: { x: 207, y: 572 } },
  stomach: { side: "right", row: 322, target: { x: 370, y: 360 } },
  pancreas: { side: "right", row: 452, target: { x: 355, y: 440 } },
  "small-intestine": { side: "right", row: 578, target: { x: 290, y: 580 } },
  hernia: { side: "right", row: 700, target: { x: 342, y: 620 } },
}

function rowPercent(row: number): string {
  return `${((row - DIAGRAM_VIEW.y) / DIAGRAM_VIEW.height) * 100}%`
}

type OrganDiagramProps = {
  svgMarkup?: string
  organs: Record<OrganId, OrganContent>
  organOrder: OrganId[]
  locale: Locale
  selectedId: OrganId
  hoveredId: OrganId | null
  matchedIds: Set<OrganId>
  isFiltered: boolean
  labels: Dictionary["treatments"]
  /** Id of the panel the label buttons control, so assistive tech links them. */
  controlsId?: string
  onSelect: (id: OrganId) => void
  onHover: (id: OrganId | null) => void
}

export function OrganDiagram({
  svgMarkup,
  organs,
  organOrder,
  locale,
  selectedId,
  hoveredId,
  matchedIds,
  isFiltered,
  labels,
  controlsId,
  onSelect,
  onHover,
}: OrganDiagramProps) {
  const callouts = organOrder.filter((id) => CALLOUTS[id])

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[30rem]",
        // Column reserved on each side for the organ labels.
        "[--rail:clamp(72px,17.5vw,104px)]",
      )}
    >
      <div className="relative mx-auto w-[calc(100%-2*var(--rail))]">
        <div className="relative w-full" style={{ aspectRatio: `${DIAGRAM_VIEW.width} / ${DIAGRAM_VIEW.height}` }}>
          <GastroDiagramCanvas
            svgMarkup={svgMarkup}
            selectedId={selectedId}
            hoveredId={hoveredId}
            matchedIds={matchedIds}
            isFiltered={isFiltered}
            label={labels.diagramLabel}
            className="absolute inset-0"
            onSelect={onSelect}
            onHover={onHover}
          />

          <svg
            aria-hidden="true"
            viewBox={`${DIAGRAM_VIEW.x} ${DIAGRAM_VIEW.y} ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {callouts.map((id) => {
              const callout = CALLOUTS[id]
              const x1 = callout.side === "left" ? DIAGRAM_VIEW.x : DIAGRAM_VIEW.x + DIAGRAM_VIEW.width
              const { x: x2, y: y2 } = callout.target
              const isSelected = selectedId === id
              const isHovered = hoveredId === id
              const isActive = isSelected || isHovered
              const isMatched = !isFiltered || matchedIds.has(id)
              const d = `M ${x1} ${callout.row} L ${x2} ${y2}`

              return (
                <g
                  key={id}
                  className={cn(
                    "transition-opacity duration-150",
                    !isMatched && !isActive && "opacity-35",
                  )}
                >
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--color-plate)"
                    strokeOpacity={0.9}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--color-panel)"
                    strokeOpacity={isActive ? 1 : 0.5}
                    strokeWidth={isActive ? 1.8 : 1.1}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r={isActive ? 5.5 : 4}
                    fill="var(--color-panel)"
                    fillOpacity={isActive ? 1 : 0.6}
                    stroke="var(--color-plate)"
                    strokeWidth={1.6}
                  />
                </g>
              )
            })}
          </svg>

          <div
            role="group"
            aria-label={labels.listLabel}
            className="pointer-events-none absolute inset-0"
          >
            {callouts.map((id) => {
              const organ = organs[id]
              if (!organ) return null

              const callout = CALLOUTS[id]
              const isLeft = callout.side === "left"
              const isSelected = selectedId === id
              const isHovered = hoveredId === id
              const isActive = isSelected || isHovered
              const isMatched = !isFiltered || matchedIds.has(id)
              const accent = ORGAN_ACCENTS[id]
              const name = organ.label[locale] || organ.name[locale]

              const dot = (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 shrink-0 rounded-full transition-transform duration-150",
                    isActive && "scale-125",
                  )}
                  style={{
                    backgroundColor: accent,
                    boxShadow: isSelected ? "0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent)" : undefined,
                  }}
                />
              )

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-controls={controlsId}
                  onClick={() => onSelect(id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") onHover(id)
                  }}
                  onPointerLeave={() => onHover(hoveredId === id ? null : hoveredId)}
                  onFocus={() => onHover(id)}
                  onBlur={() => onHover(null)}
                  style={{ top: rowPercent(callout.row) }}
                  className={cn(
                    "pointer-events-auto absolute flex min-h-11 w-[var(--rail)] -translate-y-1/2 cursor-pointer select-none items-center gap-1.5 py-1 text-xs leading-[1.2] font-semibold underline-offset-4 transition-[color,opacity] duration-150 md:text-[13px]",
                    isLeft ? "right-full justify-end text-right" : "left-full justify-start text-left",
                    isSelected
                      ? "text-primary underline decoration-2"
                      : isHovered
                        ? "text-primary underline decoration-1"
                        : "text-foreground/85 underline decoration-transparent hover:text-primary hover:decoration-primary/50",
                    !isMatched && !isActive && "opacity-40",
                  )}
                >
                  {isLeft ? (
                    <>
                      <span className="text-balance">{name}</span>
                      {dot}
                    </>
                  ) : (
                    <>
                      {dot}
                      <span className="text-balance">{name}</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
