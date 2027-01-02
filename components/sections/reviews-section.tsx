import {
  GoogleReviewsCarousel,
  type ReviewSlide,
} from "@/components/google-reviews-carousel"
import { GoogleGMark } from "@/components/google-g-mark"
import { RatingStars } from "@/components/rating-stars"
import { getGoogleReviews, hasGoogleReviewsConfig } from "@/lib/google-reviews"
import type { Dictionary, Locale } from "@/lib/translations"

const PREVIEW_NOTICE_MISSING_KEY =
  "Google reviews preview: add GOOGLE_MAPS_API_KEY in project settings (Vars) to load live reviews from the Dr. Anoop Singh Khod Google Maps listing. GOOGLE_PLACE_ID is optional — the listing is matched by name in Hisar when it is absent."
const PREVIEW_NOTICE_FETCH_FAILED =
  "Google reviews could not be loaded. Check that GOOGLE_MAPS_API_KEY is valid and the Places API (New) is enabled for it."

function relativeDateLabel(publishTime: string | null, locale: Locale): string | null {
  if (!publishTime) return null
  const timestamp = new Date(publishTime).getTime()
  if (Number.isNaN(timestamp)) return null

  const formatter = new Intl.RelativeTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    numeric: "auto",
  })
  const diffMs = timestamp - Date.now()
  const minutes = Math.round(diffMs / 60_000)
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute")
  const hours = Math.round(diffMs / 3_600_000)
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour")
  const days = Math.round(diffMs / 86_400_000)
  if (Math.abs(days) < 31) return formatter.format(days, "day")
  const months = Math.round(days / 30.44)
  if (Math.abs(months) < 12) return formatter.format(months, "month")
  return formatter.format(Math.round(days / 365.25), "year")
}

/** Only rendered in preview when the Google listing is unavailable, so the gap is explainable. */
function PreviewNotice({ message }: { message: string }) {
  return (
    <section
      id="reviews"
      aria-label="Google reviews preview notice"
      className="scroll-mt-24 border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <p className="rounded-xl border border-dashed border-border bg-background p-5 text-pretty text-sm text-muted-foreground">
          {message}
        </p>
      </div>
    </section>
  )
}

export async function ReviewsSection({
  t,
  locale,
}: {
  t: Dictionary
  locale: Locale
}) {
  const data = await getGoogleReviews()

  if (!data || data.reviews.length === 0) {
    if (process.env.NODE_ENV === "production") return null
    return (
      <PreviewNotice
        message={
          hasGoogleReviewsConfig() ? PREVIEW_NOTICE_FETCH_FAILED : PREVIEW_NOTICE_MISSING_KEY
        }
      />
    )
  }

  const slides: ReviewSlide[] = data.reviews.map((review) => ({
    id: review.id,
    author: review.author,
    photoUri: review.photoUri,
    rating: review.rating,
    text: review.text,
    dateLabel: relativeDateLabel(review.publishTime, locale),
    reviewUri: review.reviewUri,
  }))

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="on-teal scroll-mt-24 border-b border-border bg-panel text-panel-foreground"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-accent-soft">
              <GoogleGMark className="size-4" />
              {t.reviews.eyebrow}
            </p>
            <h2
              id="reviews-heading"
              className="mt-3 text-balance text-3xl font-bold tracking-[-0.022em] text-panel-foreground md:text-4xl"
            >
              {t.reviews.heading}
            </h2>
            <p className="mt-3 text-pretty text-lg text-panel-foreground/80">
              {t.reviews.intro}
            </p>
          </div>

          {data.rating !== null ? (
            <div className="flex shrink-0 items-center gap-4">
              <p className="text-5xl font-bold tracking-[-0.022em] text-accent-soft">
                {data.rating.toFixed(1)}
              </p>
              <div>
                <RatingStars
                  rating={data.rating}
                  size="lg"
                  label={`${t.reviews.ratingAria}: ${data.rating.toFixed(1)} / 5`}
                />
                {data.reviewCount !== null ? (
                  <p className="mt-1 text-sm text-panel-foreground/75">
                    {data.reviewCount} {t.reviews.countSuffix}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-10 md:mt-12">
          <GoogleReviewsCarousel
            reviews={slides}
            mapsUri={data.mapsUri}
            labels={{
              carousel: t.reviews.heading,
              prev: t.reviews.prev,
              next: t.reviews.next,
              goTo: t.reviews.goTo,
              pauseAutoplay: t.reviews.pauseAutoplay,
              playAutoplay: t.reviews.playAutoplay,
              ratingAria: t.reviews.ratingAria,
              viewOnGoogle: t.reviews.viewOnGoogle,
              readAll: t.reviews.readAll,
              loadMore: t.reviews.loadMore,
              opensInNewTab: t.actions.opensInNewTab,
            }}
          />
        </div>
      </div>
    </section>
  )
}
