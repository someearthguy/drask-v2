"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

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
  esophagus: { side: "left", row: 176, target: { x: 288, y: 189 } },
  liver: { side: "left", row: 340, target: { x: 214, y: 372 } },
  gallbladder: { side: "left", row: 470, target: { x: 250, y: 450 } },
  colon: { side: "left", row: 644, target: { x: 207, y: 572 } },
  stomach: { side: "right", row: 314, target: { x: 370, y: 360 } },
  pancreas: { side: "right", row: 446, target: { x: 355, y: 440 } },
  "small-intestine": { side: "right", row: 578, target: { x: 290, y: 580 } },
  hernia: { side: "right", row: 702, target: { x: 342, y: 620 } },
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
  /** True while the guided tour is moving the focus from organ to organ. */
  tourActive: boolean
  /** Shows the animated "Tap an organ" hint until the visitor interacts. */
  showTapCue: boolean
  reducedMotion: boolean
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
  tourActive,
  showTapCue,
  reducedMotion,
  labels,
  controlsId,
  onSelect,
  onHover,
}: OrganDiagramProps) {
  const callouts = organOrder.filter((id) => CALLOUTS[id])

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[26rem]",
        // Column reserved on each side for the organ buttons.
        "[--rail:clamp(102px,27vw,122px)]",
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
            reducedMotion={reducedMotion}
            label={labels.diagramLabel}
            className="absolute inset-0"
            onSelect={onSelect}
            onHover={onHover}
          />

          {showTapCue ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[52%] left-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2.5"
            >
              <span className="relative grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/35 ring-1 ring-primary-foreground/30">
                <span className="gi-tap-ring absolute inset-0 rounded-full border-2 border-primary" />
                <span className="gi-tap-ring gi-tap-ring--late absolute inset-0 rounded-full border-2 border-primary" />
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="gi-tap-finger relative size-7"
                >
                  <path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74Zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38Z" />
                </svg>
              </span>
              <span className="rounded-full border border-primary/25 bg-card/95 px-3 py-1 text-sm font-semibold whitespace-nowrap text-foreground shadow-md backdrop-blur-sm">
                {labels.tapCue}
              </span>
            </div>
          ) : null}

          <svg
            aria-hidden="true"
            viewBox={`${DIAGRAM_VIEW.x} ${DIAGRAM_VIEW.y} ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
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
                    "transition-opacity duration-200",
                    !isMatched && !isActive && "opacity-30",
                  )}
                >
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--color-plate)"
                    strokeOpacity={0.92}
                    strokeWidth={3.8}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--color-panel)"
                    strokeOpacity={isActive ? 0.55 : 0.4}
                    strokeWidth={isActive ? 1.7 : 1.1}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke-width,stroke-opacity] duration-200"
                  />
                  {isActive ? (
                    <>
                      <path
                        d={d}
                        fill="none"
                        stroke="var(--color-panel)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        className="gi-leader-flow"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r={8}
                        fill="none"
                        stroke="var(--color-panel)"
                        strokeWidth={1.3}
                        className="gi-target-ring"
                        vectorEffect="non-scaling-stroke"
                      />
                    </>
                  ) : null}
                  <circle
                    cx={x2}
                    cy={y2}
                    r={isActive ? 5.4 : 4}
                    fill="var(--color-panel)"
                    fillOpacity={isActive ? 1 : 0.6}
                    stroke="var(--color-plate)"
                    strokeWidth={2}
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
              // While another organ is being previewed on hover, the diagram lights that organ,
              // so the filled pill moves with the light and the selection steps back to an outline.
              const isPreviewed = isHovered || (isSelected && hoveredId === null)
              const isTourFocus = tourActive && isSelected && hoveredId === null
              const accent = ORGAN_ACCENTS[id]
              const name = organ.label[locale] || organ.name[locale]

              const dot = (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 shrink-0 rounded-full transition-transform duration-200",
                    isPreviewed && "scale-110",
                  )}
                  style={{
                    backgroundColor: accent,
                    boxShadow: isPreviewed
                      ? "0 0 0 2px color-mix(in srgb, var(--color-primary-foreground) 70%, transparent)"
                      : "0 0 0 2px color-mix(in srgb, var(--color-card) 92%, transparent)",
                  }}
                />
              )

              const chevronClass =
                "size-3 shrink-0 opacity-65 transition-transform duration-200 md:size-3.5"

              const chevron = isLeft ? (
                <ChevronLeft aria-hidden="true" className={chevronClass} />
              ) : (
                <ChevronRight aria-hidden="true" className={chevronClass} />
              )

              return (
                <button
                  key={id}
                  type="button"
                  lang={locale}
                  aria-pressed={isSelected}
                  aria-controls={controlsId}
                  onClick={() => onSelect(id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") onHover(id)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse" && hoveredId === id) onHover(null)
                  }}
                  onFocus={() => onHover(id)}
                  onBlur={() => {
                    if (hoveredId === id) onHover(null)
                  }}
                  style={{ top: rowPercent(callout.row) }}
                  className={cn(
                    "pointer-events-auto absolute flex h-11 w-[var(--rail)] -translate-y-1/2 cursor-pointer touch-manipulation items-center gap-1 overflow-hidden rounded-full border px-1 text-[clamp(12px,3.05vw,13.5px)] leading-[1.15] font-semibold tracking-[-0.01em] hyphens-auto transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.95] active:border-primary active:bg-primary active:text-primary-foreground md:px-2 md:text-[14px]",
                    isLeft ? "right-full" : "left-full",
                    isPreviewed
                      ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                      : isActive
                        ? "border-primary bg-surface text-primary shadow-md shadow-primary/15 ring-2 ring-primary/25"
                        : "border-border bg-card text-foreground shadow-sm hover:border-primary/70 hover:bg-surface hover:text-primary hover:shadow-md",
                    !isMatched && !isActive && "opacity-40",
                    "[@media(prefers-reduced-motion:reduce)]:transition-none",
                    isTourFocus && "gi-tour-sheen",
                  )}
                >
                  {isLeft ? (
                    <>
                      {chevron}
                      <span className="min-w-0 flex-1 text-right">{name}</span>
                      {dot}
                    </>
                  ) : (
                    <>
                      {dot}
                      <span className="min-w-0 flex-1 text-left">{name}</span>
                      {chevron}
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
