"use client"

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from "react"

import { ORGAN_ORDER, type OrganId } from "@/data/gastro-services"
import { cn } from "@/lib/utils"

const ORGAN_ID_SET = new Set<string>(ORGAN_ORDER)

/**
 * The exported illustration carries wide empty margins (the figure spans x 98–482 of a
 * 580-wide canvas). Cropping to the figure lets the organ labels sit right beside it
 * without shrinking the anatomy.
 */
export const DIAGRAM_VIEW = { x: 88, y: 8, width: 404, height: 792 } as const

const CROPPED_VIEW_BOX = `${DIAGRAM_VIEW.x} ${DIAGRAM_VIEW.y} ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`

type GastroDiagramCanvasProps = {
  /** Trusted SVG markup read on the server from public/digestive-system-diagram.svg */
  svgMarkup?: string
  selectedId: OrganId
  hoveredId: OrganId | null
  matchedIds: Set<OrganId>
  isFiltered: boolean
  /** Accessible name for the whole illustration. */
  label: string
  className?: string
  onSelect: (id: OrganId) => void
  onHover: (id: OrganId | null) => void
}

/**
 * Prefixes internal SVG ids and url(#…) references so the illustration can be mounted more
 * than once on a page without its gradients, masks and clip paths colliding. The data-organ
 * and data-layer attributes stay untouched, because the interactive states key off them.
 */
function scopeSvgIds(raw: string, prefix: string): string {
  return raw
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/\bviewBox="[^"]*"/i, `viewBox="${CROPPED_VIEW_BOX}"`)
    .replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`)
    .replace(/(\b(?:xlink:)?href)="#([^"]+)"/g, `$1="#${prefix}$2"`)
}

function organFromTarget(target: EventTarget | null): OrganId | null {
  if (!(target instanceof Element)) return null
  const id = target.closest("[data-organ]")?.getAttribute("data-organ")
  return id && ORGAN_ID_SET.has(id) ? (id as OrganId) : null
}

export function GastroDiagramCanvas({
  svgMarkup,
  selectedId,
  hoveredId,
  matchedIds,
  isFiltered,
  label,
  className,
  onSelect,
  onHover,
}: GastroDiagramCanvasProps) {
  const rawId = useId()
  const hostId = useMemo(() => `gi-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [rawId])
  const hostRef = useRef<HTMLDivElement>(null)

  const svgHtml = useMemo(
    () => (svgMarkup ? { __html: scopeSvgIds(svgMarkup, `${hostId}-`) } : null),
    [svgMarkup, hostId],
  )

  // The exported SVG ships English labels and role="button" organ groups. The organ labels
  // beside the illustration are the real controls, so the drawing itself is one image to
  // assistive tech; pointer taps on the organs keep working.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const svg = host.querySelector("svg")
    if (svg) {
      svg.setAttribute("role", "img")
      svg.setAttribute("aria-label", label)
    }

    host.querySelectorAll<SVGElement>("[data-organ]").forEach((node) => {
      node.removeAttribute("role")
      node.removeAttribute("tabindex")
      node.removeAttribute("aria-label")
      node.setAttribute("aria-hidden", "true")
    })
  }, [svgHtml, label])

  // One scoped stylesheet drives every visual state, including overriding inline opacity
  // values that the exported SVG carries on its organ groups.
  const dynamicCss = useMemo(() => {
    const scope = `[data-gi-host="${hostId}"]`
    const activeId = hoveredId ?? selectedId
    const teal = "var(--color-primary)"
    const glow = (alpha: number) => `color-mix(in srgb, ${teal} ${alpha}%, transparent)`

    const rules = [
      `${scope} svg { display: block; width: 100%; height: 100%; user-select: none; }`,
      `${scope} [data-organ] { cursor: pointer; outline: none; transition: opacity 200ms ease, filter 200ms ease; }`,
      `@media (prefers-reduced-motion: reduce) { ${scope} [data-organ] { transition: none; } }`,
    ]

    if (isFiltered) {
      ORGAN_ORDER.forEach((id) => {
        if (!matchedIds.has(id) && id !== activeId) {
          rules.push(
            `${scope} [data-organ="${id}"] { opacity: 0.18 !important; filter: saturate(0.3) !important; }`,
          )
        }
      })
    } else if (activeId && activeId !== "hernia") {
      // The hernia markers are a thin overlay on the abdominal wall, so the organs behind
      // them stay readable instead of fading out the whole figure.
      ORGAN_ORDER.forEach((id) => {
        if (id !== activeId) {
          rules.push(`${scope} [data-organ="${id}"] { opacity: 0.62 !important; }`)
        }
      })
    }

    // Fade the structures that sit in front of the organ being inspected.
    if (activeId === "pancreas") {
      rules.push(`${scope} [data-organ="stomach"] { opacity: 0.3 !important; }`)
    }
    if (activeId === "gallbladder") {
      rules.push(`${scope} [data-organ="liver"] { opacity: 0.45 !important; }`)
    }
    if (activeId === "small-intestine") {
      rules.push(`${scope} [data-organ="colon"] { opacity: 0.5 !important; }`)
    }

    if (hoveredId && hoveredId !== selectedId) {
      rules.push(
        `${scope} [data-organ="${hoveredId}"] { opacity: 1 !important; filter: drop-shadow(0 3px 8px ${glow(35)}) !important; }`,
      )
    }

    rules.push(
      `${scope} [data-organ="${selectedId}"] { opacity: 1 !important; filter: drop-shadow(0 0 2px var(--color-plate)) drop-shadow(0 4px 10px ${glow(48)}) !important; }`,
    )

    return rules.join("\n")
  }, [hostId, hoveredId, selectedId, matchedIds, isFiltered])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return
    const id = organFromTarget(event.target)
    if (id !== hoveredId) onHover(id)
  }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const id = organFromTarget(event.target)
    if (id) onSelect(id)
  }

  return (
    <div className={cn("relative h-full w-full", className)}>
      <style>{dynamicCss}</style>

      <div
        ref={hostRef}
        data-gi-host={hostId}
        className="h-full w-full touch-manipulation"
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => onHover(null)}
        {...(svgHtml ? { dangerouslySetInnerHTML: svgHtml } : {})}
      >
        {svgHtml ? null : (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            {`digestive-system-diagram.svg`}
          </p>
        )}
      </div>
    </div>
  )
}
