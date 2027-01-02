"use client"

import type { CSSProperties } from "react"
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

/**
 * On narrow screens the labels sit on top of the outer edges of the illustration so the
 * figure can use the full card width. Leaders start just inside the overlay buttons, so
 * their first few units stay tucked under the button instead of leaving a gap.
 */
const OVERLAY_LEADER_X: Record<Side, number> = { left: 190, right: 390 }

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
  /** Below lg the figure fills the card and the label buttons overlay its edges. */
  compact: boolean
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
  compact,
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
        "relative mx-auto w-full",
        // Column width: the figure fills the card while compact, and leaves room for the
        // label columns beside it on wider screens.
        compact
          ? "max-w-[27rem] [--rail:clamp(104px,24vw,112px)]"
          : "max-w-[32rem] [--rail:112px]",
      )}
    >
      <div className={cn("relative mx-auto", compact ? "w-full" : "w-[calc(100%-2*var(--rail))]")}>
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
              className="pointer-events-none absolute top-[52%] left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <div className="gi-tap-float flex flex-col items-center gap-3">
                <span className="gi-tap-beat relative grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/60 ring-4 ring-primary-foreground/40">
                  <span className="gi-tap-ring absolute inset-0 rounded-full border-[3px] border-primary" />
                  <span className="gi-tap-ring gi-tap-ring--late absolute inset-0 rounded-full border-[3px] border-primary" />
                  <span className="gi-tap-ring gi-tap-ring--later absolute inset-0 rounded-full border-[3px] border-accent" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="gi-tap-finger relative size-8"
                  >
                    <path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74Zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38Z" />
                  </svg>
                </span>
                <span className="gi-tap-label rounded-full border-2 border-primary-foreground/50 bg-primary px-4 py-1.5 text-sm font-bold whitespace-nowrap text-primary-foreground shadow-xl shadow-primary/40">
                  {labels.tapCue}
                </span>
              </div>
            </div>
          ) : null}

          <svg
            aria-hidden="true"
            viewBox={`${DIAGRAM_VIEW.x} ${DIAGRAM_VIEW.y} ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {callouts.map((id) => {
              const callout = CALLOUTS[id]
              const x1 = compact
                ? OVERLAY_LEADER_X[callout.side]
                : callout.side === "left"
                  ? DIAGRAM_VIEW.x
                  : DIAGRAM_VIEW.x + DIAGRAM_VIEW.width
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
              // so the filled button moves with the light and the selection steps back to an outline.
              const isPreviewed = isHovered || (isSelected && hoveredId === null)
              const isTourFocus = tourActive && isSelected && hoveredId === null
              const accent = ORGAN_ACCENTS[id]
              const name = organ.label[locale] || organ.name[locale]

              return (
                <button
                  key={id}
                  type="button"
                  lang={locale}
                  aria-pressed={isSelected}
                  aria-controls={controlsId}
                  data-filled={isPreviewed}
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
                  style={{ top: rowPercent(callout.row), "--organ-accent": accent } as CSSProperties}
                  className={cn(
                    "gi-organ-btn pointer-events-auto absolute cursor-pointer touch-manipulation select-none",
                    compact
                      ? isLeft
                        ? "left-0"
                        : "right-0"
                      : isLeft
                        ? "right-full"
                        : "left-full",
                    !isMatched && !isActive && "opacity-40",
                    isTourFocus && "gi-tour-sheen",
                    "[@media(prefers-reduced-motion:reduce)]:transition-none",
                  )}
                >
                  {isLeft ? (
                    <>
                      <span aria-hidden="true" className="gi-organ-btn__arrow">
                        <ChevronRight className="size-3.5" strokeWidth={2.75} />
                      </span>
                      <span className="min-w-0 flex-1 text-right break-words">{name}</span>
                      <span aria-hidden="true" className="gi-organ-btn__bar" />
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true" className="gi-organ-btn__bar" />
                      <span className="min-w-0 flex-1 text-left break-words">{name}</span>
                      <span aria-hidden="true" className="gi-organ-btn__arrow">
                        <ChevronLeft className="size-3.5" strokeWidth={2.75} />
                      </span>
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
