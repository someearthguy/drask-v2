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
import { OrganPhysicsEngine } from "@/lib/organ-physics"
import { cn } from "@/lib/utils"

const ORGAN_ID_SET = new Set<string>(ORGAN_ORDER)

/**
 * The exported illustration carries wide empty margins (the figure spans x 178–402 of a
 * 580-wide canvas, and the torso fades out towards y 800). Cropping to the figure lets
 * the organ labels sit right beside the anatomy without shrinking it.
 */
export const DIAGRAM_VIEW = { x: 166, y: 8, width: 248, height: 792 } as const

const CROPPED_VIEW_BOX = `${DIAGRAM_VIEW.x} ${DIAGRAM_VIEW.y} ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`

type GastroDiagramCanvasProps = {
  /** Trusted SVG markup read on the server from public/digestive-system-diagram.svg */
  svgMarkup?: string
  selectedId: OrganId
  hoveredId: OrganId | null
  matchedIds: Set<OrganId>
  isFiltered: boolean
  reducedMotion: boolean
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
  reducedMotion,
  label,
  className,
  onSelect,
  onHover,
}: GastroDiagramCanvasProps) {
  const rawId = useId()
  const hostId = useMemo(() => `gi-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [rawId])
  const hostRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<OrganPhysicsEngine | null>(null)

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

      // Organs swell and shift when focused. Clipping the whole organ stack to the body
      // silhouette keeps each one inside the torso edge instead of spilling past the skin.
      if (!svg.querySelector("[data-organ-clip]")) {
        const clipGroup = document.createElementNS(svg.namespaceURI ?? "http://www.w3.org/2000/svg", "g")
        clipGroup.setAttribute("data-organ-clip", "")
        clipGroup.setAttribute("clip-path", `url(#${hostId}-body-clip)`)
        const organGroups = Array.from(svg.children).filter(
          (child): child is SVGGElement =>
            child.tagName.toLowerCase() === "g" && child.hasAttribute("data-organ"),
        )
        const first = organGroups[0]
        if (first?.parentNode) {
          first.parentNode.insertBefore(clipGroup, first)
          organGroups.forEach((group) => clipGroup.appendChild(group))
        }
      }
    }

    host.querySelectorAll<SVGElement>("[data-organ]").forEach((node) => {
      node.removeAttribute("role")
      node.removeAttribute("tabindex")
      node.removeAttribute("aria-label")
      node.setAttribute("aria-hidden", "true")
    })
  }, [svgHtml, label])

  // Physics: the focused organ swells, neighbours give way, everything else greys out.
  useEffect(() => {
    const host = hostRef.current
    const svg = host?.querySelector("svg")
    if (!host || !svg) return

    const engine = new OrganPhysicsEngine(svg, `${hostId}-`)
    engineRef.current = engine

    const observer = new IntersectionObserver(
      (entries) => engine.setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 },
    )
    observer.observe(host)

    return () => {
      observer.disconnect()
      engine.destroy()
      engineRef.current = null
    }
  }, [svgHtml, hostId])

  useEffect(() => {
    engineRef.current?.setFocus(selectedId)
  }, [selectedId, svgHtml])

  useEffect(() => {
    engineRef.current?.setHovered(hoveredId)
  }, [hoveredId, svgHtml])

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion, svgHtml])

  // The physics engine paints focus, glow and greying itself. What remains here is the
  // paint transition for those filters, plus the hard "filtered out" state.
  const dynamicCss = useMemo(() => {
    const scope = `[data-gi-host="${hostId}"]`
    const rules = [
      `${scope} svg { display: block; width: 100%; height: 100%; user-select: none; }`,
      `${scope} [data-organ] { cursor: pointer; outline: none; transition: filter 300ms ease; }`,
    ]

    if (isFiltered) {
      ORGAN_ORDER.forEach((id) => {
        if (!matchedIds.has(id)) {
          rules.push(
            `${scope} [data-organ="${id}"] { opacity: 0.16 !important; filter: grayscale(1) !important; }`,
          )
        }
      })
    }

    return rules.join("\n")
  }, [hostId, matchedIds, isFiltered])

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
