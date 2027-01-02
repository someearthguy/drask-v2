"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from "react"
import { CalendarCheck, Check, ChevronLeft, ChevronRight, Pause, Play, Search, Star, X } from "lucide-react"

import { OrganDiagram } from "@/components/organ-diagram"
import { useLocale } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import {
  ORGAN_ACCENTS,
  ORGAN_TOUR_ORDER,
  organHasCancer,
  type GastroContent,
  type OrganContent,
  type OrganId,
  type OtherService,
} from "@/data/gastro-services"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { Dictionary, Locale } from "@/lib/translations"
import { cn } from "@/lib/utils"

/**
 * Below lg the illustration is tall enough to fill the screen, so the explanation opens in a
 * bottom sheet over it instead of sitting further down the page.
 */
const COMPACT_QUERY = "(max-width: 1023px)"
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

/** How long the guided tour rests on each organ before moving to the next. */
const TOUR_STEP_MS = 2300

const DETAIL_ID = "treatments-detail"
const SHEET_ID = "treatments-sheet"
const OTHER_ID = "other-procedures"

type Labels = Dictionary["treatments"]

function searchableText(organ: OrganContent): string {
  return [
    organ.name.en,
    organ.name.hi,
    organ.summary.en,
    organ.summary.hi,
    ...organ.searchTerms,
    ...organ.conditions.flatMap((item) => [item.label.en, item.label.hi]),
    ...organ.procedures.flatMap((item) => [item.label.en, item.label.hi]),
  ]
    .join(" ")
    .toLowerCase()
}

function serviceText(service: OtherService): string {
  return [
    service.title.en,
    service.title.hi,
    service.summary.en,
    service.summary.hi,
    ...service.searchTerms,
  ]
    .join(" ")
    .toLowerCase()
}

function CancerBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
      <Star aria-hidden="true" className="size-3" fill="currentColor" />
      {label}
    </span>
  )
}

function OrganDetail({
  organ,
  labels,
  locale,
  stepLabel,
  onPrev,
  onNext,
  onBookAppointment,
  className,
}: {
  organ: OrganContent
  labels: Labels
  locale: Locale
  stepLabel: string
  onPrev: () => void
  onNext: () => void
  onBookAppointment?: () => void
  className?: string
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          aria-hidden="true"
          className="size-3 rounded-full"
          style={{ backgroundColor: ORGAN_ACCENTS[organ.id] }}
        />
        <h3 className="text-2xl font-bold tracking-tight text-foreground">{organ.name[locale]}</h3>
        {organHasCancer(organ) ? <CancerBadge label={labels.cancerTag} /> : null}
      </div>

      <p className="mt-2 text-pretty text-base text-muted-foreground">{organ.summary[locale]}</p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <h4 className="font-sans text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {labels.conditionsHeading}
          </h4>
          <ul className="mt-3 flex flex-col gap-2">
            {organ.conditions.map((item) => (
              <li
                key={item.label.en}
                className="flex items-start gap-2 text-base leading-snug text-foreground"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/45"
                />
                <span>{item.label[locale]}</span>
                {item.isCancer ? <CancerStar label={labels.cancerTag} /> : null}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {labels.proceduresHeading}
          </h4>
          <ul className="mt-3 flex flex-col gap-2">
            {organ.procedures.map((item) => (
              <li
                key={item.label.en}
                className="flex items-start gap-2 text-base leading-snug text-foreground"
              >
                <Check aria-hidden="true" className="mt-[3px] size-4 shrink-0 text-primary" />
                <span>{item.label[locale]}</span>
                {item.isCancer ? <CancerStar label={labels.cancerTag} /> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button asChild variant="outline" size="sm">
            <a href="#appointments" onClick={onBookAppointment}>
              <CalendarCheck aria-hidden="true" className="size-4" />
              {labels.bookCta}
            </a>
          </Button>

          <div className="flex items-center gap-1">
            <StepButton label={labels.prevOrgan} onClick={onPrev} direction="prev" />
            <span aria-hidden="true" className="min-w-12 text-center text-sm tabular-nums text-muted-foreground">
              {stepLabel}
            </span>
            <StepButton label={labels.nextOrgan} onClick={onNext} direction="next" />
          </div>
        </div>
      </div>
    </div>
  )
}

function CancerStar({ label }: { label: string }) {
  return (
    <>
      <Star aria-hidden="true" className="mt-[5px] size-3 shrink-0 text-accent" fill="currentColor" />
      <span className="sr-only">{label}</span>
    </>
  )
}

function StepButton({
  label,
  onClick,
  direction,
}: {
  label: string
  onClick: () => void
  direction: "prev" | "next"
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-primary"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  )
}

export function TreatmentsExplorer({
  content,
  svgMarkup,
}: {
  content: GastroContent
  svgMarkup?: string
}) {
  const { t, locale } = useLocale()
  const labels = t.treatments
  const { organs, organOrder, otherServices } = content

  const [query, setQuery] = useState("")
  const [cancerOnly, setCancerOnly] = useState(false)
  const [selectedId, setSelectedId] = useState<OrganId>(organOrder[0] ?? "liver")
  const [hoveredId, setHoveredId] = useState<OrganId | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  // The animated "Tap an organ" hint stays until the visitor interacts once.
  const [cueDismissed, setCueDismissed] = useState(false)

  // Guided tour: until the visitor interacts, focus walks through every organ so the
  // diagram demonstrates its own interactivity, including on touch screens.
  const [tourEnabled, setTourEnabled] = useState(true)
  const [tourIndex, setTourIndex] = useState(() =>
    Math.max(0, ORGAN_TOUR_ORDER.indexOf(organOrder[0] ?? "liver")),
  )
  const [diagramInView, setDiagramInView] = useState(false)
  const diagramCardRef = useRef<HTMLDivElement>(null)

  const isCompact = useMediaQuery(COMPACT_QUERY)
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY)
  const needle = query.trim().toLowerCase()
  const isFiltered = needle.length > 0 || cancerOnly
  const tourActive = tourEnabled && diagramInView && !reducedMotion && !isFiltered

  const matchedOrgans = useMemo(
    () =>
      organOrder.filter((id) => {
        const organ = organs[id]
        if (!organ) return false
        if (cancerOnly && !organHasCancer(organ)) return false
        return !needle || searchableText(organ).includes(needle)
      }),
    [organOrder, organs, cancerOnly, needle],
  )

  const matchedServices = useMemo(
    () =>
      otherServices.filter((service) => {
        if (cancerOnly && !service.isCancer) return false
        return !needle || serviceText(service).includes(needle)
      }),
    [otherServices, cancerOnly, needle],
  )

  const matchedSet = useMemo(() => new Set(matchedOrgans), [matchedOrgans])

  // Typing in the search moves the selection to the first organ that still matches.
  useEffect(() => {
    if (matchedOrgans.length > 0 && !matchedSet.has(selectedId)) setSelectedId(matchedOrgans[0])
  }, [matchedOrgans, matchedSet, selectedId])

  // A search or filter takes over the focus, so the tour steps aside for good.
  useEffect(() => {
    if (isFiltered) setTourEnabled(false)
  }, [isFiltered])

  // The tour only runs while the illustration is actually on screen.
  useEffect(() => {
    const node = diagramCardRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => setDiagramInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.3 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Moving the tour always moves the focus with it, so the detail panel follows along.
  useEffect(() => {
    if (!tourActive) return
    const nextId = ORGAN_TOUR_ORDER[tourIndex] ?? organOrder[0]
    if (nextId) setSelectedId((current) => (current === nextId ? current : nextId))
  }, [tourActive, tourIndex, organOrder])

  useEffect(() => {
    if (!tourActive) return
    const timer = window.setTimeout(() => {
      setTourIndex((index) => (index + 1) % ORGAN_TOUR_ORDER.length)
    }, TOUR_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [tourActive, tourIndex])

  // Any deliberate interaction hands control back to the visitor.
  const engage = (event?: SyntheticEvent) => {
    const target = event?.target
    if (target instanceof Element && target.closest("[data-tour-toggle]")) return
    if (tourEnabled) setTourEnabled(false)
    setCueDismissed(true)
  }

  const toggleTour = () => {
    if (tourEnabled) {
      setTourEnabled(false)
      return
    }
    const currentIndex = Math.max(0, ORGAN_TOUR_ORDER.indexOf(selectedId))
    setTourIndex((currentIndex + 1) % ORGAN_TOUR_ORDER.length)
    setTourEnabled(true)
  }

  const organ = organs[selectedId] ?? organs[organOrder[0] ?? "liver"]
  const stepList = matchedOrgans.length > 0 ? matchedOrgans : organOrder
  const stepIndex = Math.max(0, stepList.indexOf(selectedId))
  const controlsId = isCompact ? (sheetOpen ? SHEET_ID : undefined) : DETAIL_ID

  const select = (id: OrganId) => {
    setTourEnabled(false)
    setCueDismissed(true)
    setSelectedId(id)
    setHoveredId(null)
    // Choosing an organ that the current filter hides means the visitor wants to see it.
    if (isFiltered && !matchedSet.has(id)) {
      setQuery("")
      setCancerOnly(false)
    }
    if (isCompact) setSheetOpen(true)
  }

  const hover = (id: OrganId | null) => {
    if (id !== null) {
      setTourEnabled(false)
      setCueDismissed(true)
    }
    setHoveredId(id)
  }

  const step = (direction: -1 | 1) => {
    setTourEnabled(false)
    const next = stepList[(stepIndex + direction + stepList.length) % stepList.length]
    setSelectedId(next)
  }

  return (
    <div onClickCapture={engage} onKeyDownCapture={engage} onFocusCapture={engage}>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-x-10 lg:gap-y-4">
        <div
          ref={diagramCardRef}
          className="card-surface p-3 sm:p-4 md:p-5 lg:sticky lg:top-24 lg:col-start-1 lg:row-start-1"
        >
          <p className="text-pretty px-1 text-sm text-muted-foreground">{labels.diagramHint}</p>

          <div className="mt-2">
            <OrganDiagram
              svgMarkup={svgMarkup}
              organs={organs}
              organOrder={organOrder}
              locale={locale}
              selectedId={selectedId}
              hoveredId={hoveredId}
              matchedIds={matchedSet}
              isFiltered={isFiltered}
              compact={isCompact}
              tourActive={tourActive}
              showTapCue={!cueDismissed && !isFiltered}
              reducedMotion={reducedMotion}
              labels={labels}
              controlsId={controlsId}
              onSelect={select}
              onHover={hover}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/70 px-1 pt-3">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Star aria-hidden="true" className="size-3 text-accent" fill="currentColor" />
              {labels.cancerLegend}
            </p>
            {reducedMotion ? null : (
              <button
                type="button"
                data-tour-toggle=""
                onClick={toggleTour}
                className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:border-primary md:min-h-9"
              >
                {tourEnabled ? (
                  <Pause aria-hidden="true" className="size-3.5" fill="currentColor" />
                ) : (
                  <Play aria-hidden="true" className="size-3.5" fill="currentColor" />
                )}
                {tourEnabled ? labels.tourPause : labels.tourPlay}
              </button>
            )}
          </div>
        </div>

        <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4">
          <div className="flex flex-col gap-4">
            <div className="relative w-full">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.searchLabel}
                className="h-11 w-full rounded-full border border-border bg-background pr-4 pl-10 text-base text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-primary"
              />
            </div>

            <div
              role="group"
              aria-label={labels.filterLabel}
              className="flex flex-nowrap items-center gap-2"
            >
              <FilterPill pressed={!cancerOnly} onClick={() => setCancerOnly(false)}>
                {labels.filterAll}
              </FilterPill>
              <FilterPill pressed={cancerOnly} onClick={() => setCancerOnly((value) => !value)}>
                <Star aria-hidden="true" className="size-3.5" fill="currentColor" />
                {labels.filterCancer}
              </FilterPill>
            </div>
          </div>

          <div className="lg:flex lg:flex-1 lg:flex-col">
            {isFiltered && matchedOrgans.length === 0 ? (
              <div className="card-surface p-6">
                <p className="text-xl font-bold tracking-tight text-foreground">{labels.noOrganMatchTitle}</p>
                <p className="mt-2 text-pretty text-base text-muted-foreground">
                  {labels.noOrganMatchBody}
                </p>
                {matchedServices.length > 0 ? (
                  <a
                    href={`#${OTHER_ID}`}
                    className="mt-3 inline-flex min-h-11 items-center text-base font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {labels.jumpToProcedures}
                  </a>
                ) : null}
              </div>
            ) : (
              <div
                id={DETAIL_ID}
                aria-live={tourActive ? "off" : "polite"}
                className="card-surface hidden p-5 md:p-6 lg:flex lg:flex-1 lg:flex-col"
              >
                <OrganDetail
                  organ={organ}
                  labels={labels}
                  locale={locale}
                  stepLabel={`${stepIndex + 1} / ${stepList.length}`}
                  onPrev={() => step(-1)}
                  onNext={() => step(1)}
                  className="h-full"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {matchedServices.length > 0 ? (
        <section
          id={OTHER_ID}
          aria-labelledby={`${OTHER_ID}-heading`}
          className="mt-14 scroll-mt-24 border-t border-border pt-10"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h3
              id={`${OTHER_ID}-heading`}
              className="text-balance text-2xl font-bold tracking-[-0.018em] text-foreground"
            >
              {labels.otherHeading}
            </h3>
            <p className="mt-2 text-pretty text-base text-muted-foreground">
              {labels.otherSubheading}
            </p>
          </div>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matchedServices.map((service) => (
              <li
                key={service.id}
                className={cn(
                  "rounded-lg border border-border border-l-4 bg-card p-5 text-card-foreground shadow-2xs transition-shadow hover:shadow-md",
                  service.isCancer ? "border-l-accent" : "border-l-primary",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                  <h4 className="text-xl leading-snug font-bold tracking-tight text-foreground">
                    {service.title[locale]}
                  </h4>
                  {service.isCancer ? <CancerBadge label={labels.cancerTag} /> : null}
                </div>
                <p className="mt-2 text-pretty text-base text-muted-foreground">
                  {service.summary[locale]}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Drawer open={isCompact && sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerContent
          id={SHEET_ID}
          aria-describedby={undefined}
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-border bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]"
        >
          <div className="flex justify-end">
            <DrawerTitle className="sr-only">{organ.name[locale]}</DrawerTitle>
            <DrawerClose asChild>
              <button
                type="button"
                aria-label={labels.closeSheet}
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </DrawerClose>
          </div>

          <OrganDetail
            organ={organ}
            labels={labels}
            locale={locale}
            stepLabel={`${stepIndex + 1} / ${stepList.length}`}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onBookAppointment={() => setSheetOpen(false)}
            className="-mt-1"
          />
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function FilterPill({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-primary hover:text-primary",
      )}
    >
      {children}
    </button>
  )
}
