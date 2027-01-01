"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Autoplay from "embla-carousel-autoplay"
import useEmblaCarousel from "embla-carousel-react"
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Plus } from "lucide-react"

import { GoogleGMark } from "@/components/google-g-mark"
import { RatingStars } from "@/components/rating-stars"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { externalLinkProps } from "@/lib/contact-props"
import { cn } from "@/lib/utils"

export type ReviewSlide = {
  id: string
  author: string
  photoUri: string | null
  rating: number
  text: string
  dateLabel: string | null
  reviewUri: string | null
}

export type ReviewsCarouselLabels = {
  carousel: string
  prev: string
  next: string
  goTo: string
  ratingAria: string
  viewOnGoogle: string
  readAll: string
  loadMore: string
  opensInNewTab: string
  pauseAutoplay: string
  playAutoplay: string
}

const AUTOPLAY_DELAY_MS = 5000
const INITIAL_VISIBLE_REVIEWS = 5
const LOAD_MORE_BATCH = 5

type AutoplayIntent = "auto" | "on" | "off"

const controlButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full border border-panel-foreground/25 bg-panel-foreground/10 text-panel-foreground transition-colors hover:border-panel-foreground hover:bg-panel-foreground hover:text-panel disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-panel-foreground/25 disabled:hover:bg-panel-foreground/10 disabled:hover:text-panel-foreground"

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "G"
  const first = parts[0].charAt(0)
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : ""
  return `${first}${last}`.toUpperCase() || "G"
}

export function GoogleReviewsCarousel({
  reviews,
  mapsUri,
  labels,
}: {
  reviews: ReviewSlide[]
  mapsUri: string
  labels: ReviewsCarouselLabels
}) {
  // Hover, focus and drag pausing are handled below so a manual pause is never undone by them.
  const [autoplayPlugin] = useState(() =>
    Autoplay({
      delay: AUTOPLAY_DELAY_MS,
      playOnInit: false,
      stopOnInteraction: true,
      stopOnMouseEnter: false,
      stopOnFocusIn: false,
    }),
  )
  // Loop keeps the track endless, so autoplay wraps from the last review to the first instead of stopping at the end.
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: true, containScroll: "trimSnaps" },
    [autoplayPlugin],
  )
  const [snapCount, setSnapCount] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [autoplayIntent, setAutoplayIntent] = useState<AutoplayIntent>("auto")
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  // Every review is already in the browser, so "load more" reveals cached slides and never calls Google.
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.min(INITIAL_VISIBLE_REVIEWS, reviews.length),
  )
  const visibleReviews = reviews.slice(0, visibleCount)
  const hasMoreReviews = visibleCount < reviews.length

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncPreference = () => setPrefersReducedMotion(query.matches)
    syncPreference()
    query.addEventListener("change", syncPreference)
    return () => query.removeEventListener("change", syncPreference)
  }, [])

  const autoplayEnabled =
    snapCount > 1 &&
    (autoplayIntent === "on" || (autoplayIntent === "auto" && !prefersReducedMotion))

  useEffect(() => {
    if (!emblaApi) return
    if (autoplayEnabled) {
      autoplayPlugin.play()
    } else {
      autoplayPlugin.stop()
    }
  }, [emblaApi, autoplayPlugin, autoplayEnabled])

  // Appending slides changes the snap list, so rebuild the loop and restart autoplay the plugin lost on reInit.
  const renderedCountRef = useRef(visibleReviews.length)
  useEffect(() => {
    if (!emblaApi) return
    if (renderedCountRef.current === visibleReviews.length) return
    renderedCountRef.current = visibleReviews.length
    emblaApi.reInit()
    if (autoplayEnabled) autoplayPlugin.play()
  }, [emblaApi, autoplayPlugin, autoplayEnabled, visibleReviews.length])

  const pauseAutoplay = () => {
    if (autoplayEnabled) autoplayPlugin.stop()
  }

  const resumeAutoplay = () => {
    if (autoplayEnabled) autoplayPlugin.play()
  }

  const syncSelection = useCallback((api: NonNullable<typeof emblaApi>) => {
    setSelectedIndex(api.selectedScrollSnap())
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  useEffect(() => {
    if (!emblaApi) return
    const syncSnaps = () => {
      setSnapCount(emblaApi.scrollSnapList().length)
      syncSelection(emblaApi)
    }
    syncSnaps()
    emblaApi.on("select", syncSelection).on("reInit", syncSnaps)
    return () => {
      emblaApi.off("select", syncSelection).off("reInit", syncSnaps)
    }
  }, [emblaApi, syncSelection])

  const hasMultipleSlides = snapCount > 1

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.carousel}
      tabIndex={0}
      onMouseEnter={pauseAutoplay}
      onMouseLeave={resumeAutoplay}
      onFocus={pauseAutoplay}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) resumeAutoplay()
      }}
      onPointerUp={resumeAutoplay}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault()
          emblaApi?.scrollPrev()
        } else if (event.key === "ArrowRight") {
          event.preventDefault()
          emblaApi?.scrollNext()
        }
      }}
      className="rounded-xl"
    >
      <div ref={emblaRef} className="overflow-hidden">
        <ul className="-ml-4 flex touch-pan-y items-stretch">
          {visibleReviews.map((review, index) => (
            <li
              key={review.id}
              aria-label={`${index + 1} / ${visibleReviews.length}`}
              className="min-w-0 flex-[0_0_88%] pl-4 sm:flex-[0_0_62%] lg:flex-[0_0_44%]"
            >
              <figure className="flex h-full flex-col rounded-xl border border-panel-foreground/15 bg-panel-strong p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-11 border border-panel-foreground/15">
                      {review.photoUri ? (
                        <AvatarImage
                          src={review.photoUri}
                          alt=""
                          referrerPolicy="no-referrer"
                        />
                      ) : null}
                      <AvatarFallback className="bg-panel-foreground/10 text-sm font-semibold text-panel-foreground">
                        {initialsFor(review.author)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-panel-foreground">
                        {review.author}
                      </p>
                      {review.dateLabel ? (
                        <p className="text-sm text-panel-foreground/70">
                          {review.dateLabel}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <GoogleGMark className="size-5 shrink-0" />
                </div>

                <blockquote className="mt-4 flex-1 text-pretty text-base leading-relaxed text-panel-foreground/90">
                  <p className="line-clamp-8">{review.text}</p>
                </blockquote>

                <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-panel-foreground/15 pt-3">
                  <RatingStars
                    rating={review.rating}
                    label={`${labels.ratingAria}: ${review.rating} / 5`}
                  />
                  {review.reviewUri ? (
                    <a
                      {...externalLinkProps(review.reviewUri)}
                      className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-panel-foreground underline-offset-4 hover:underline"
                    >
                      {labels.viewOnGoogle}
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                      <span className="sr-only"> {labels.opensInNewTab}</span>
                    </a>
                  ) : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={cn(
          "mt-6 flex flex-wrap items-center gap-4",
          hasMultipleSlides ? "justify-between" : "justify-end",
        )}
      >
        {hasMultipleSlides ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-label={labels.prev}
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canScrollPrev}
              className={controlButtonClass}
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>

            <div className="flex items-center">
              {Array.from({ length: snapCount }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`${labels.goTo} ${index + 1}`}
                  aria-current={index === selectedIndex ? "true" : undefined}
                  onClick={() => emblaApi?.scrollTo(index)}
                  className="group inline-flex min-h-11 items-center px-1.5"
                >
                  <span
                    className={cn(
                      "h-2 rounded-full transition-all",
                      index === selectedIndex
                        ? "w-6 bg-accent-soft"
                        : "w-2 bg-panel-foreground/35 group-hover:bg-panel-foreground/70",
                    )}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-label={labels.next}
              onClick={() => emblaApi?.scrollNext()}
              disabled={!canScrollNext}
              className={controlButtonClass}
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>

            <button
              type="button"
              aria-label={autoplayEnabled ? labels.pauseAutoplay : labels.playAutoplay}
              onClick={() => setAutoplayIntent(autoplayEnabled ? "off" : "on")}
              className={controlButtonClass}
            >
              {autoplayEnabled ? (
                <Pause aria-hidden="true" className="size-5" />
              ) : (
                <Play aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        ) : null}

        <a
          {...externalLinkProps(mapsUri)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-panel-foreground underline-offset-4 hover:underline"
        >
          {labels.readAll}
          <ArrowUpRight aria-hidden="true" className="size-5" />
          <span className="sr-only"> {labels.opensInNewTab}</span>
        </a>
      </div>

      {hasMoreReviews ? (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((count) => Math.min(count + LOAD_MORE_BATCH, reviews.length))
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-panel-foreground/25 bg-panel-foreground/10 px-5 text-sm font-semibold text-panel-foreground transition-colors hover:border-panel-foreground hover:bg-panel-foreground hover:text-panel"
          >
            {labels.loadMore}
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
