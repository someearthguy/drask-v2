import type { OrganId } from "@/data/gastro-services"

export type OrganPhysicsConfig = {
  /** Scale of the focused organ (1.18 = 18% expansion). */
  expansion: number
  /** Multiplier on every displacement impulse, so neighbours visibly give way. */
  squeeze: number
  stiffness: number
  damping: number
  breathing: boolean
}

type LayerKey =
  | "esophagus"
  | "liver"
  | "gallbladder"
  | "stomach"
  | "pancreas"
  | "duodenum"
  | "small-intestine"
  | "colon"

type Bounds = { minX: number; maxX: number; minY: number; maxY: number }

type LayerSpec = {
  /** Suffix of the scoped <g id> in the illustration. */
  id: string
  /** Pivot for expansion and the collision centre, in illustration coordinates. */
  cx: number
  cy: number
  /** Approximate radius, used for collision relaxation. */
  r: number
  soft: number
  /** Offsets the breathing wave so the organs do not rise and fall in lockstep. */
  phase: number
  b: Bounds
}

type LayerDef = LayerSpec & { el: SVGGElement }

type LayerState = {
  dx: number
  dy: number
  vx: number
  vy: number
  iso: number
  viso: number
  qx: number
  qy: number
  vqx: number
  vqy: number
  rot: number
  vrot: number
  op: number
  vop: number
}

type LayerTarget = {
  dx: number
  dy: number
  iso: number
  qx: number
  qy: number
  rot: number
  op: number
}

type HerniaZone = {
  el: SVGGElement
  cx: number
  cy: number
  base: string
  s: number
  vs: number
}

const LAYER_ORDER: LayerKey[] = [
  "esophagus",
  "liver",
  "gallbladder",
  "stomach",
  "pancreas",
  "duodenum",
  "small-intestine",
  "colon",
]

const LAYER_SPECS: Record<LayerKey, LayerSpec> = {
  esophagus: {
    id: "organ-esophagus",
    cx: 301,
    cy: 250,
    r: 32,
    soft: 0.65,
    phase: 0,
    b: { minX: -10, maxX: 10, minY: -6, maxY: 8 },
  },
  liver: {
    id: "organ-liver",
    cx: 270,
    cy: 367,
    r: 58,
    soft: 0.7,
    phase: 0.2,
    b: { minX: -16, maxX: 16, minY: -16, maxY: 14 },
  },
  gallbladder: {
    id: "organ-gallbladder",
    cx: 240,
    cy: 412,
    r: 24,
    soft: 0.95,
    phase: 0.35,
    b: { minX: -12, maxX: 12, minY: -12, maxY: 14 },
  },
  stomach: {
    id: "organ-stomach",
    cx: 332,
    cy: 384,
    r: 48,
    soft: 1.05,
    phase: 0.3,
    b: { minX: -14, maxX: 14, minY: -14, maxY: 16 },
  },
  pancreas: {
    id: "organ-pancreas",
    cx: 319,
    cy: 443,
    r: 40,
    soft: 0.95,
    phase: 0.5,
    b: { minX: -14, maxX: 14, minY: -12, maxY: 14 },
  },
  duodenum: {
    id: "organ-small-intestine-duodenum",
    cx: 282,
    cy: 456,
    r: 34,
    soft: 1,
    phase: 0.55,
    b: { minX: -12, maxX: 12, minY: -10, maxY: 12 },
  },
  "small-intestine": {
    id: "organ-small-intestine",
    cx: 284,
    cy: 581,
    r: 54,
    soft: 1.2,
    phase: 0.85,
    b: { minX: -12, maxX: 12, minY: -14, maxY: 14 },
  },
  colon: {
    id: "organ-colon",
    cx: 290,
    cy: 565,
    r: 68,
    soft: 0.9,
    phase: 0.75,
    b: { minX: -10, maxX: 10, minY: -12, maxY: 14 },
  },
}

/** Umbilical, incisional and the two groin markers, in illustration coordinates. */
const HERNIA_ZONES = [
  { cx: 290, cy: 504 },
  { cx: 290, cy: 558 },
  { cx: 238, cy: 620 },
  { cx: 342, cy: 620 },
]

const PAIRS: [LayerKey, LayerKey][] = [
  ["liver", "stomach"],
  ["liver", "gallbladder"],
  ["stomach", "pancreas"],
  ["pancreas", "duodenum"],
  ["pancreas", "colon"],
  ["duodenum", "colon"],
  ["stomach", "colon"],
  ["gallbladder", "duodenum"],
]

/** Opacity an organ settles at while another organ holds the focus. */
const DIM_OPACITY = 0.34
/** Even lower for a structure that sits in front of the focused organ. */
const COVER_OPACITY = 0.15

const glow = (percent: number) =>
  `color-mix(in srgb, var(--color-primary) ${percent}%, transparent)`

// Every state keeps the same filter function list, so the browser can interpolate
// between them instead of snapping when the focus moves.
const FILTER_IDLE = `grayscale(0) brightness(1) drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)`
const FILTER_DIM = `grayscale(1) brightness(0.96) drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)`
const FILTER_HOVER = `grayscale(0) brightness(1) drop-shadow(0 0 1px var(--color-plate)) drop-shadow(0 4px 12px ${glow(42)})`
const FILTER_FOCUS = `grayscale(0) brightness(1) drop-shadow(0 0 1.5px var(--color-plate)) drop-shadow(0 6px 16px ${glow(58)})`
const FILTER_HERNIA = `grayscale(0) brightness(1.12) drop-shadow(0 0 1.5px var(--color-plate)) drop-shadow(0 5px 14px ${glow(62)})`

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

function stepSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  velocity += ((target - value) * stiffness - velocity * damping) * dt
  value += velocity * dt
  return [value, velocity]
}

function createState(): LayerState {
  return {
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    iso: 1,
    viso: 0,
    qx: 0,
    qy: 0,
    vqx: 0,
    vqy: 0,
    rot: 0,
    vrot: 0,
    op: 1,
    vop: 0,
  }
}

function createTarget(): LayerTarget {
  return { dx: 0, dy: 0, iso: 1, qx: 0, qy: 0, rot: 0, op: 1 }
}

/**
 * Drives the illustration's organ groups: the focused organ swells, its neighbours are
 * pushed and squashed through spring physics, and everything else fades and desaturates.
 * Runs on rAF only while it is moving, visible and not in reduced-motion mode.
 */
export class OrganPhysicsEngine {
  private readonly config: OrganPhysicsConfig
  private readonly layers: Partial<Record<LayerKey, LayerDef>> = {}
  private readonly keys: LayerKey[]
  private readonly state = {} as Record<LayerKey, LayerState>
  private readonly targets = {} as Record<LayerKey, LayerTarget>
  private readonly herniaGroup: SVGGElement | null
  private readonly herniaLabels: SVGGElement | null
  private readonly herniaZones: HerniaZone[] = []
  private readonly torsoEl: SVGGElement | null

  private focus: OrganId | null = null
  private hovered: OrganId | null = null
  private reducedMotion = false
  private visible = true
  private destroyed = false

  private herniaScale = 1
  private herniaVScale = 0
  private herniaOp = 1
  private herniaVOp = 0

  /** Spring-driven give of the torso skin while an organ holds the focus. */
  private torsoBulge = 0
  private torsoVBulge = 0

  private rafId: number | null = null
  private lastTime = 0
  private elapsed = 0

  constructor(svg: SVGSVGElement, prefix: string, config: Partial<OrganPhysicsConfig> = {}) {
    this.config = {
      expansion: 1.18,
      squeeze: 1.35,
      stiffness: 70,
      damping: 0.5,
      breathing: true,
      ...config,
    }

    const find = (id: string) =>
      svg.querySelector<SVGGElement>(`[id="${prefix}${id}"]`)

    for (const key of LAYER_ORDER) {
      const el = find(LAYER_SPECS[key].id)
      if (!el) continue
      this.layers[key] = { ...LAYER_SPECS[key], el }
      this.state[key] = createState()
      this.targets[key] = createTarget()
    }
    this.keys = LAYER_ORDER.filter((key) => this.layers[key])

    this.herniaGroup = find("organ-hernia")
    this.herniaLabels = find("hernia-labels")
    this.torsoEl = find("layer-torso")

    if (this.herniaGroup) {
      const zones = Array.from(this.herniaGroup.children).filter(
        (child): child is SVGGElement =>
          child.tagName.toLowerCase() === "g" && child.id !== `${prefix}hernia-labels`,
      )
      zones.forEach((el, index) => {
        const centre = HERNIA_ZONES[index]
        if (!centre) return
        this.herniaZones.push({
          el,
          cx: centre.cx,
          cy: centre.cy,
          base: el.getAttribute("transform") ?? "",
          s: 1,
          vs: 0,
        })
      })
    }

    this.wake()
  }

  setFocus(focus: OrganId | null) {
    if (this.focus === focus) return
    this.focus = focus
    this.refresh()
  }

  setHovered(hovered: OrganId | null) {
    if (this.hovered === hovered) return
    this.hovered = hovered
    this.refresh()
  }

  setReducedMotion(reduced: boolean) {
    if (this.reducedMotion === reduced) return
    this.reducedMotion = reduced
    if (reduced) this.stop()
    this.refresh()
  }

  setVisible(visible: boolean) {
    if (this.visible === visible) return
    this.visible = visible
    if (!visible) this.stop()
    else this.wake()
  }

  destroy() {
    this.destroyed = true
    this.stop()
  }

  private refresh() {
    this.updateHighlight()
    this.wake()
  }

  private stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  private wake() {
    if (this.destroyed || this.rafId !== null || !this.visible) return
    this.lastTime = 0
    this.rafId = requestAnimationFrame(this.tick)
  }

  private isLit(key: LayerKey, primary: OrganId): boolean {
    if (primary === "small-intestine") {
      return key === "small-intestine" || key === "duodenum"
    }
    return key === primary
  }

  /** Paints colour, glow and greying. Opacity itself is spring-driven in applyDOM. */
  private updateHighlight() {
    const primary = this.hovered ?? this.focus

    for (const key of this.keys) {
      const el = this.layers[key]!.el
      if (!primary) {
        el.style.filter = FILTER_IDLE
      } else if (!this.isLit(key, primary)) {
        el.style.filter = FILTER_DIM
      } else if (
        this.hovered === primary &&
        this.focus !== null &&
        this.focus !== this.hovered
      ) {
        el.style.filter = FILTER_HOVER
      } else {
        el.style.filter = FILTER_FOCUS
      }
    }

    if (this.herniaGroup) {
      this.herniaGroup.style.filter =
        primary === "hernia"
          ? FILTER_HERNIA
          : primary
            ? FILTER_DIM
            : FILTER_IDLE
    }
    if (this.herniaLabels) {
      this.herniaLabels.style.opacity = primary === "hernia" ? "1" : "0"
    }
  }

  private addImpulse(
    targets: Record<LayerKey, LayerTarget>,
    key: LayerKey,
    weight: number,
    dx: number,
    dy: number,
    rot = 0,
    qMag = 0,
    isoDelta = 0,
  ) {
    const target = targets[key]
    if (!target) return
    const squeeze = this.config.squeeze
    target.dx += dx * weight * squeeze
    target.dy += dy * weight * squeeze
    target.rot += rot * weight * squeeze
    target.iso += isoDelta * weight
    if (qMag !== 0) {
      const magnitude = Math.hypot(dx, dy) || 1
      const q = qMag * weight * squeeze * (this.layers[key]?.soft ?? 1)
      target.qx += (dx / magnitude) * q
      target.qy += (dy / magnitude) * q
    }
  }

  private applyInfluence(
    targets: Record<LayerKey, LayerTarget>,
    organ: OrganId,
    weight: number,
  ) {
    if (weight <= 0) return
    const expansion = this.config.expansion - 1
    const squeeze = this.config.squeeze

    if (organ === "liver") {
      targets.liver.iso += expansion * weight
      this.addImpulse(targets, "stomach", weight, 18, 12, 3.5, 0.13)
      this.addImpulse(targets, "gallbladder", weight, -6, 14, -2, 0.1)
      this.addImpulse(targets, "pancreas", weight, 4, 12, 1.5, 0.1)
      this.addImpulse(targets, "duodenum", weight, 0, 12, 0, 0.09)
      this.addImpulse(targets, "colon", weight, 0, 14, 0, 0.11)
      this.addImpulse(targets, "small-intestine", weight, 0, 10, 0, 0.08)
      this.addImpulse(targets, "esophagus", weight, 0, 0, -2.5, 0.04)
    } else if (organ === "stomach") {
      targets.stomach.iso += expansion * weight
      this.addImpulse(targets, "liver", weight, -16, -12, -3, 0.11)
      this.addImpulse(targets, "pancreas", weight, -6, 16, -2, 0.15)
      this.addImpulse(targets, "duodenum", weight, -10, 8, -1.5, 0.11)
      this.addImpulse(targets, "colon", weight, 0, 18, 0, 0.13)
      this.addImpulse(targets, "small-intestine", weight, 0, 14, 0, 0.1)
      this.addImpulse(targets, "esophagus", weight, 0, -4, 2, 0.05)
    } else if (organ === "gallbladder") {
      targets.gallbladder.iso += expansion * 1.45 * weight
      this.addImpulse(targets, "liver", weight, -14, -18, -4, 0.08)
      this.addImpulse(targets, "stomach", weight, 12, 2, 2, 0.08)
      this.addImpulse(targets, "duodenum", weight, 8, 6, 1.5, 0.09)
      this.addImpulse(targets, "pancreas", weight, 6, 8, 1, 0.08)
      this.addImpulse(targets, "colon", weight, 0, 10, 0, 0.07)
    } else if (organ === "pancreas") {
      targets.pancreas.iso += expansion * 1.15 * weight
      this.addImpulse(targets, "liver", weight, -10, -14, -2.5, 0.06)
      this.addImpulse(targets, "stomach", weight, 16, -20, -4, 0.09)
      this.addImpulse(targets, "duodenum", weight, -10, 6, -1.5, 0.11)
      this.addImpulse(targets, "colon", weight, 0, 18, 0, 0.13)
      this.addImpulse(targets, "small-intestine", weight, 0, 14, 0, 0.1)
    } else if (organ === "small-intestine") {
      targets["small-intestine"].iso += expansion * 1.05 * weight
      targets.duodenum.iso += expansion * 0.45 * weight
      targets.duodenum.dy += -4 * weight * squeeze
      targets.colon.iso += expansion * 0.4 * weight
      this.addImpulse(targets, "stomach", weight, 0, -12, 0, 0.09)
      this.addImpulse(targets, "pancreas", weight, 0, -12, 0, 0.09)
      this.addImpulse(targets, "liver", weight, 0, -8, 0, 0.06)
    } else if (organ === "colon") {
      targets.colon.iso += expansion * 0.62 * weight
      this.addImpulse(targets, "small-intestine", weight, 0, 0, 0, 0, -0.14 * squeeze)
      this.addImpulse(targets, "stomach", weight, 0, -16, 0, 0.12)
      this.addImpulse(targets, "pancreas", weight, 0, -16, 0, 0.12)
      this.addImpulse(targets, "duodenum", weight, 0, -12, 0, 0.09)
      this.addImpulse(targets, "liver", weight, 0, -10, 0, 0.07)
    } else if (organ === "esophagus") {
      targets.esophagus.iso += expansion * 0.72 * weight
      this.addImpulse(targets, "liver", weight, -8, 12, -2, 0.09)
      this.addImpulse(targets, "stomach", weight, 10, 12, 2.5, 0.1)
      this.addImpulse(targets, "pancreas", weight, 0, 8, 0, 0.06)
    } else if (organ === "hernia") {
      for (const key of this.keys) {
        targets[key].iso = 1 - 0.06 * weight
      }
    }
  }

  private computeTargets(): OrganId | null {
    for (const key of this.keys) {
      const target = this.targets[key]
      target.dx = 0
      target.dy = 0
      target.iso = 1
      target.qx = 0
      target.qy = 0
      target.rot = 0
      target.op = 1
    }

    const primary = this.hovered ?? this.focus
    if (this.hovered) {
      this.applyInfluence(this.targets, this.hovered, 1)
      if (this.focus && this.focus !== this.hovered) {
        this.applyInfluence(this.targets, this.focus, 0.34)
      }
    } else if (this.focus) {
      this.applyInfluence(this.targets, this.focus, 1)
    }

    // Two-substep pairwise relaxation, so expanding organs nudge their neighbours
    // instead of overlapping them.
    if (primary && primary !== "hernia") {
      const squeeze = this.config.squeeze
      for (let pass = 0; pass < 2; pass++) {
        for (const [a, b] of PAIRS) {
          const defA = this.layers[a]
          const defB = this.layers[b]
          if (!defA || !defB) continue
          const targetA = this.targets[a]
          const targetB = this.targets[b]
          const restDistance = Math.hypot(defB.cx - defA.cx, defB.cy - defA.cy)
          const minDistance =
            restDistance * 0.88 +
            (defA.r * (targetA.iso - 1) + defB.r * (targetB.iso - 1)) * 0.45
          const dx = defB.cx + targetB.dx - (defA.cx + targetA.dx)
          const dy = defB.cy + targetB.dy - (defA.cy + targetA.dy)
          const distance = Math.hypot(dx, dy) || 1
          if (distance < minDistance) {
            const push = (minDistance - distance) * 0.22 * squeeze
            const nx = dx / distance
            const ny = dy / distance
            const wa = a === primary ? 0.12 : defA.soft / (defA.soft + defB.soft)
            const wb = b === primary ? 0.12 : defB.soft / (defA.soft + defB.soft)
            targetA.dx -= nx * push * wa
            targetA.dy -= ny * push * wa
            targetB.dx += nx * push * wb
            targetB.dy += ny * push * wb
          }
        }
      }
    }

    const breathOn = this.config.breathing && !this.reducedMotion
    for (const key of this.keys) {
      const def = this.layers[key]!
      const target = this.targets[key]
      if (breathOn) {
        const wave = Math.sin(this.elapsed * 0.24 * Math.PI * 2 - def.phase)
        target.dy += wave * 1.3
        target.iso += wave * 0.008
      }
      target.dx = clamp(target.dx, def.b.minX, def.b.maxX)
      target.dy = clamp(target.dy, def.b.minY, def.b.maxY)
      const qMag = Math.hypot(target.qx, target.qy)
      if (qMag > 0.24) {
        target.qx = (target.qx / qMag) * 0.24
        target.qy = (target.qy / qMag) * 0.24
      }
    }

    this.applyDimming(primary)
    return primary
  }

  private applyDimming(primary: OrganId | null) {
    if (!primary) return
    for (const key of this.keys) {
      if (!this.isLit(key, primary)) {
        this.targets[key].op = Math.min(this.targets[key].op, DIM_OPACITY)
      }
    }
    // Structures that cover the focused organ fade further back so it reads clearly.
    if (primary === "pancreas") {
      this.targets.stomach.op = Math.min(this.targets.stomach.op, COVER_OPACITY)
    }
    if (primary === "gallbladder") {
      this.targets.liver.op = Math.min(this.targets.liver.op, COVER_OPACITY)
    }
    if (primary === "small-intestine") {
      this.targets.colon.op = Math.min(this.targets.colon.op, COVER_OPACITY)
    }
  }

  private herniaTarget(primary: OrganId | null) {
    const lit = primary === "hernia"
    return {
      scale: lit ? (this.hovered === "hernia" ? 1.28 : 1.36) : 1,
      op: lit ? 1 : primary ? DIM_OPACITY : 1,
    }
  }

  private applyDOM() {
    for (const key of this.keys) {
      const def = this.layers[key]!
      const s = this.state[key]
      const qMag = Math.hypot(s.qx, s.qy)
      let transform: string
      if (qMag > 0.0005) {
        const angle = (Math.atan2(s.qy, s.qx) * 180) / Math.PI
        const q = clamp(qMag, 0, 0.24)
        const sPar = s.iso * (1 - q)
        const sPerp = s.iso * (1 + q * 0.44)
        transform =
          `translate(${(def.cx + s.dx).toFixed(2)},${(def.cy + s.dy).toFixed(2)}) ` +
          `rotate(${(s.rot + angle).toFixed(2)}) scale(${sPar.toFixed(4)},${sPerp.toFixed(4)}) ` +
          `rotate(${(-angle).toFixed(2)}) translate(${(-def.cx).toFixed(2)},${(-def.cy).toFixed(2)})`
      } else {
        transform =
          `translate(${(def.cx + s.dx).toFixed(2)},${(def.cy + s.dy).toFixed(2)}) ` +
          `rotate(${s.rot.toFixed(2)}) scale(${s.iso.toFixed(4)}) ` +
          `translate(${(-def.cx).toFixed(2)},${(-def.cy).toFixed(2)})`
      }
      def.el.setAttribute("transform", transform)
      def.el.style.opacity = s.op.toFixed(3)
    }

    if (this.herniaGroup) {
      this.herniaGroup.style.opacity = this.herniaOp.toFixed(3)
      for (const zone of this.herniaZones) {
        const scaleTf = `translate(${zone.cx},${zone.cy}) scale(${zone.s.toFixed(4)}) translate(${-zone.cx},${-zone.cy})`
        zone.el.setAttribute("transform", zone.base ? `${zone.base} ${scaleTf}` : scaleTf)
      }
    }

    if (this.torsoEl) {
      // The skin breathes with the organs and gives a little room when one of them is lit.
      const breath =
        this.config.breathing && !this.reducedMotion
          ? Math.sin(this.elapsed * 0.24 * Math.PI * 2)
          : 0
      const bulge = this.torsoBulge
      const focused = this.hovered ?? this.focus
      const focusDef =
        focused && focused !== "hernia" ? this.layers[focused as LayerKey] : undefined
      const shiftX = focusDef ? clamp((290 - focusDef.cx) * 0.06, -2.5, 2.5) * bulge : 0
      const shiftY = focusDef ? clamp((430 - focusDef.cy) * 0.04, -2, 2) * bulge : 0
      const sx = 1 + breath * 0.0016 + bulge * 0.006
      const sy = 1 + breath * 0.0034 + bulge * 0.0045
      const cy = 430 + shiftY + breath * 0.5
      this.torsoEl.setAttribute(
        "transform",
        `translate(${(290 + shiftX).toFixed(2)} ${cy.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-290 -430)`,
      )
    }
  }

  private tick = (now: number) => {
    this.rafId = null
    if (this.destroyed || !this.visible) return
    if (!this.lastTime) this.lastTime = now
    const dt = Math.min(0.032, (now - this.lastTime) / 1000)
    this.lastTime = now
    this.elapsed += dt

    const primary = this.computeTargets()
    const herniaTarget = this.herniaTarget(primary)
    const torsoTarget = primary && primary !== "hernia" ? 1 : 0

    if (this.reducedMotion) {
      for (const key of this.keys) {
        const s = this.state[key]
        const target = this.targets[key]
        s.dx = target.dx * 0.35
        s.dy = target.dy * 0.35
        s.iso = target.iso
        s.qx = 0
        s.qy = 0
        s.rot = 0
        s.op = target.op
        s.vx = 0
        s.vy = 0
        s.viso = 0
        s.vqx = 0
        s.vqy = 0
        s.vrot = 0
        s.vop = 0
      }
      this.herniaScale = herniaTarget.scale
      this.herniaVScale = 0
      this.herniaOp = herniaTarget.op
      this.herniaVOp = 0
      this.torsoBulge = torsoTarget
      this.torsoVBulge = 0
      for (const zone of this.herniaZones) {
        zone.s = herniaTarget.scale
        zone.vs = 0
      }
      this.applyDOM()
      return
    }

    const stiffness = this.config.stiffness
    const damping = 2 * this.config.damping * Math.sqrt(stiffness)
    let moving = this.config.breathing

    for (const key of this.keys) {
      const s = this.state[key]
      const target = this.targets[key]
      ;[s.dx, s.vx] = stepSpring(s.dx, s.vx, target.dx, stiffness, damping, dt)
      ;[s.dy, s.vy] = stepSpring(s.dy, s.vy, target.dy, stiffness, damping, dt)
      ;[s.iso, s.viso] = stepSpring(s.iso, s.viso, target.iso, stiffness, damping, dt)
      ;[s.qx, s.vqx] = stepSpring(s.qx, s.vqx, target.qx, stiffness * 1.08, damping, dt)
      ;[s.qy, s.vqy] = stepSpring(s.qy, s.vqy, target.qy, stiffness * 1.08, damping, dt)
      ;[s.rot, s.vrot] = stepSpring(s.rot, s.vrot, target.rot, stiffness * 0.9, damping, dt)
      ;[s.op, s.vop] = stepSpring(s.op, s.vop, target.op, stiffness * 1.15, damping * 1.25, dt)

      if (!moving) {
        const energy =
          Math.abs(s.vx) +
          Math.abs(s.vy) +
          Math.abs(s.viso) * 40 +
          Math.abs(target.dx - s.dx) +
          Math.abs(target.dy - s.dy) +
          Math.abs(target.iso - s.iso) * 40 +
          Math.abs(target.op - s.op) * 40
        if (energy > 0.04) moving = true
      }
    }

    ;[this.herniaScale, this.herniaVScale] = stepSpring(
      this.herniaScale,
      this.herniaVScale,
      herniaTarget.scale,
      stiffness * 1.1,
      damping,
      dt,
    )
    ;[this.herniaOp, this.herniaVOp] = stepSpring(
      this.herniaOp,
      this.herniaVOp,
      herniaTarget.op,
      stiffness,
      damping * 1.2,
      dt,
    )
    for (const zone of this.herniaZones) {
      ;[zone.s, zone.vs] = stepSpring(
        zone.s,
        zone.vs,
        herniaTarget.scale,
        stiffness * 1.15,
        damping,
        dt,
      )
      if (
        !moving &&
        (Math.abs(zone.vs) > 0.002 || Math.abs(herniaTarget.scale - zone.s) > 0.002)
      ) {
        moving = true
      }
    }
    ;[this.torsoBulge, this.torsoVBulge] = stepSpring(
      this.torsoBulge,
      this.torsoVBulge,
      torsoTarget,
      stiffness * 0.7,
      damping * 1.1,
      dt,
    )
    if (
      !moving &&
      (Math.abs(this.torsoVBulge) > 0.0004 || Math.abs(torsoTarget - this.torsoBulge) > 0.0004)
    ) {
      moving = true
    }

    this.applyDOM()

    if (moving) {
      this.rafId = requestAnimationFrame(this.tick)
    }
  }
}
