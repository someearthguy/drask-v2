import { unstable_cache } from "next/cache"
import type { SupabaseClient } from "@supabase/supabase-js"

import { cleanEnvValue } from "@/lib/site-config"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export type GoogleReview = {
  id: string
  author: string
  authorUri: string | null
  photoUri: string | null
  rating: number
  text: string
  publishTime: string | null
  reviewUri: string | null
}

export type GoogleReviewsSummary = {
  placeName: string | null
  rating: number | null
  reviewCount: number | null
  mapsUri: string
  reviews: GoogleReview[]
}

const PLACES_API = "https://places.googleapis.com/v1"
const BUSINESS_QUERY = "Dr. Anoop Singh Khod"
const HISAR_CENTER = { latitude: 29.1492, longitude: 75.7217 }
const FALLBACK_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Dr.+Anoop+Singh+Khod+Hisar"
const DETAILS_FIELD_MASK = "id,displayName,rating,userRatingCount,googleMapsUri,reviews"

/**
 * Place Details returns at most five reviews per call, and it picks a different set of
 * five for English than for other languages. One English and one Hindi request therefore
 * expose up to ten reviews; anything beyond that accumulates in the cache over refreshes.
 */
const REVIEW_LANGUAGES = ["en", "hi"] as const

const CACHE_TABLE = "google_reviews_cache"
const STATE_TABLE = "google_reviews_cache_state"
const STATE_ROW_ID = 1
// Reviews are re-read from Google at most twice a day, no matter how much traffic the site gets.
const REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000
// Keeps a failing Google call from being retried by every request; one attempt per window.
const RETRY_COOLDOWN_MS = 15 * 60 * 1000
const DIRECT_CACHE_SECONDS = 60 * 60 * 6

type PlaceReview = {
  name?: string
  rating?: number
  text?: { text?: string; languageCode?: string }
  originalText?: { text?: string; languageCode?: string }
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string }
  publishTime?: string
  googleMapsUri?: string
}

type PlaceResult = {
  id?: string
  displayName?: { text?: string }
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
  reviews?: PlaceReview[]
}

type TextSearchPlace = {
  id?: string
  displayName?: { text?: string }
}

type FetchedPlace = {
  placeId: string
  placeName: string | null
  rating: number | null
  reviewCount: number | null
  mapsUri: string
  reviews: GoogleReview[]
}

type CacheStateRow = {
  place_id: string | null
  place_name: string | null
  rating: number | string | null
  review_count: number | null
  maps_uri: string | null
  refreshed_at: string | null
}

type CachedReviewRow = {
  id: string
  author: string
  author_uri: string | null
  photo_uri: string | null
  rating: number
  review_text: string
  publish_time: string | null
  review_uri: string | null
}

/** A key is all that is required; the place ID is resolved by name when it is not set. */
export function hasGoogleReviewsConfig(): boolean {
  return Boolean(cleanEnvValue(process.env.GOOGLE_MAPS_API_KEY ?? ""))
}

export async function getGoogleReviews(): Promise<GoogleReviewsSummary | null> {
  const apiKey = cleanEnvValue(process.env.GOOGLE_MAPS_API_KEY ?? "")
  if (!apiKey) return null

  const placeId = cleanEnvValue(process.env.GOOGLE_PLACE_ID ?? "")

  const cached = await getCachedReviews(apiKey, placeId)
  if (cached) return cached

  // Supabase is unreachable or has no rows yet, so read Google directly instead of hiding the section.
  try {
    const place = await getDirectReviews()
    return place ? toSummaryFromPlace(place) : null
  } catch (error) {
    console.error("[google-reviews] Could not load Google reviews:", describeError(error))
    return null
  }
}

async function getCachedReviews(
  apiKey: string,
  placeId: string,
): Promise<GoogleReviewsSummary | null> {
  const supabase = getSupabaseAdminClient()
  if (!supabase) return null

  try {
    const [stateResult, reviewsResult] = await Promise.all([
      supabase
        .from(STATE_TABLE)
        .select("place_id, place_name, rating, review_count, maps_uri, refreshed_at")
        .eq("id", STATE_ROW_ID)
        .maybeSingle(),
      supabase
        .from(CACHE_TABLE)
        .select("id, author, author_uri, photo_uri, rating, review_text, publish_time, review_uri")
        .order("publish_time", { ascending: false, nullsFirst: false }),
    ])

    if (stateResult.error) throw new Error(stateResult.error.message)
    if (reviewsResult.error) throw new Error(reviewsResult.error.message)

    let state = (stateResult.data as CacheStateRow | null) ?? null
    let rows = (reviewsResult.data ?? []) as CachedReviewRow[]

    if (isRefreshDue(state) && (await claimRefreshSlot(supabase))) {
      const refreshed = await refreshCache(supabase, apiKey, placeId, state, rows)
      if (refreshed) {
        state = refreshed.state
        rows = refreshed.rows
      }
    }

    if (!state || rows.length === 0) return null
    return toSummaryFromCache(state, rows)
  } catch (error) {
    console.error("[google-reviews] Review cache read failed:", describeError(error))
    return null
  }
}

function isRefreshDue(state: CacheStateRow | null): boolean {
  if (!state?.refreshed_at) return true
  const refreshedAt = new Date(state.refreshed_at).getTime()
  if (Number.isNaN(refreshedAt)) return true
  return Date.now() - refreshedAt >= REFRESH_INTERVAL_MS
}

/**
 * One conditional UPDATE acts as the lock: whichever serverless instance flips
 * refresh_attempted_at first gets the row back and may call Google.
 */
async function claimRefreshSlot(supabase: SupabaseClient): Promise<boolean> {
  const attemptCutoff = new Date(Date.now() - RETRY_COOLDOWN_MS).toISOString()
  const { data, error } = await supabase
    .from(STATE_TABLE)
    .update({ refresh_attempted_at: new Date().toISOString() })
    .eq("id", STATE_ROW_ID)
    .or(`refresh_attempted_at.is.null,refresh_attempted_at.lt.${attemptCutoff}`)
    .select("id")

  if (error) {
    console.error("[google-reviews] Could not claim refresh slot:", error.message)
    return false
  }
  return (data?.length ?? 0) > 0
}

async function refreshCache(
  supabase: SupabaseClient,
  apiKey: string,
  placeId: string,
  state: CacheStateRow | null,
  rows: CachedReviewRow[],
): Promise<{ state: CacheStateRow; rows: CachedReviewRow[] } | null> {
  let place: FetchedPlace | null
  try {
    place = await fetchPlaceReviews(apiKey, placeId)
  } catch (error) {
    console.error("[google-reviews] Google refresh failed:", describeError(error))
    return null
  }
  if (!place) return null

  const refreshedAt = new Date().toISOString()
  const fetchedRows = place.reviews.map(toCacheRow)

  // Upserted, never pruned: reviews Google stops returning stay in the cache and keep being shown.
  const { error: upsertError } = await supabase
    .from(CACHE_TABLE)
    .upsert(
      fetchedRows.map((row) => ({ ...row, last_seen_at: refreshedAt })),
      { onConflict: "id" },
    )
  if (upsertError) {
    console.error("[google-reviews] Could not store reviews:", upsertError.message)
    return null
  }

  const nextState: CacheStateRow = {
    place_id: place.placeId,
    place_name: place.placeName ?? state?.place_name ?? null,
    rating: place.rating ?? state?.rating ?? null,
    review_count: place.reviewCount ?? state?.review_count ?? null,
    maps_uri: place.mapsUri ?? state?.maps_uri ?? null,
    refreshed_at: refreshedAt,
  }

  const { error: stateError } = await supabase
    .from(STATE_TABLE)
    .update({
      place_id: nextState.place_id,
      place_name: nextState.place_name,
      rating: nextState.rating,
      review_count: nextState.review_count,
      maps_uri: nextState.maps_uri,
      refreshed_at: refreshedAt,
    })
    .eq("id", STATE_ROW_ID)
  if (stateError) {
    console.error("[google-reviews] Could not store refresh state:", stateError.message)
  }

  return { state: nextState, rows: mergeRows(rows, fetchedRows) }
}

// Next only caches GET requests, so the keyless-direct fallback is cached by wrapping the whole load.
// Upstream failures throw so a broken response is never cached for six hours.
const getDirectReviews = unstable_cache(
  async (): Promise<FetchedPlace | null> => {
    const apiKey = cleanEnvValue(process.env.GOOGLE_MAPS_API_KEY ?? "")
    if (!apiKey) return null
    const placeId = cleanEnvValue(process.env.GOOGLE_PLACE_ID ?? "")
    return fetchPlaceReviews(apiKey, placeId)
  },
  ["google-reviews-direct"],
  { revalidate: DIRECT_CACHE_SECONDS },
)

async function fetchPlaceReviews(
  apiKey: string,
  configuredPlaceId: string,
): Promise<FetchedPlace | null> {
  const resolvedPlaceId = configuredPlaceId || (await findPlaceId(apiKey))
  if (!resolvedPlaceId) return null

  const settled = await Promise.allSettled(
    REVIEW_LANGUAGES.map(async (languageCode) => {
      const response = await fetch(
        `${PLACES_API}/places/${encodeURIComponent(resolvedPlaceId)}?languageCode=${languageCode}`,
        {
          headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": DETAILS_FIELD_MASK },
          cache: "no-store",
        },
      )
      if (!response.ok) {
        throw new Error(`Place details request failed with status ${response.status}`)
      }
      return (await response.json()) as PlaceResult
    }),
  )

  const places: PlaceResult[] = []
  let firstFailure: unknown = null
  for (const result of settled) {
    if (result.status === "fulfilled") places.push(result.value)
    else {
      firstFailure ??= result.reason
      console.error("[google-reviews] One review pool failed:", describeError(result.reason))
    }
  }
  if (places.length === 0) throw firstFailure ?? new Error("No review pools loaded")

  const reviewsById = new Map<string, GoogleReview>()
  places.forEach((place, placeIndex) => {
    ;(place.reviews ?? []).forEach((review, reviewIndex) => {
      const parsed = parseReview(review, `${resolvedPlaceId}-${placeIndex}-${reviewIndex}`)
      if (parsed && !reviewsById.has(parsed.id)) reviewsById.set(parsed.id, parsed)
    })
  })

  const reviews = [...reviewsById.values()].sort(
    (a, b) => timestampOf(b.publishTime) - timestampOf(a.publishTime),
  )
  if (reviews.length === 0) return null

  const primary = places[0]
  return {
    placeId: resolvedPlaceId,
    placeName: primary.displayName?.text ?? null,
    rating: typeof primary.rating === "number" ? primary.rating : null,
    reviewCount: typeof primary.userRatingCount === "number" ? primary.userRatingCount : null,
    mapsUri: toHttpsUrl(primary.googleMapsUri) ?? FALLBACK_MAPS_URL,
    reviews,
  }
}

function parseReview(review: PlaceReview, fallbackId: string): GoogleReview | null {
  const text = collapseWhitespace(review.text?.text ?? review.originalText?.text ?? "")
  if (!text) return null

  return {
    id: review.name ?? fallbackId,
    author: review.authorAttribution?.displayName?.trim() || "Google user",
    authorUri: toHttpsUrl(review.authorAttribution?.uri),
    photoUri: toHttpsUrl(review.authorAttribution?.photoUri),
    rating: clampRating(review.rating),
    text,
    publishTime: review.publishTime ?? null,
    reviewUri: toHttpsUrl(review.googleMapsUri),
  }
}

function toCacheRow(review: GoogleReview): CachedReviewRow {
  return {
    id: review.id,
    author: review.author,
    author_uri: review.authorUri,
    photo_uri: review.photoUri,
    rating: review.rating,
    review_text: review.text,
    publish_time: review.publishTime,
    review_uri: review.reviewUri,
  }
}

function mergeRows(existing: CachedReviewRow[], fetched: CachedReviewRow[]): CachedReviewRow[] {
  const byId = new Map<string, CachedReviewRow>()
  for (const row of existing) byId.set(row.id, row)
  for (const row of fetched) byId.set(row.id, row)
  return [...byId.values()].sort(
    (a, b) => timestampOf(b.publish_time) - timestampOf(a.publish_time),
  )
}

function toSummaryFromCache(state: CacheStateRow, rows: CachedReviewRow[]): GoogleReviewsSummary {
  const rating = state.rating === null ? null : Number(state.rating)
  return {
    placeName: state.place_name,
    rating: rating !== null && Number.isFinite(rating) ? rating : null,
    reviewCount: state.review_count,
    mapsUri: toHttpsUrl(state.maps_uri) ?? FALLBACK_MAPS_URL,
    reviews: rows.map((row) => ({
      id: row.id,
      author: row.author,
      authorUri: row.author_uri,
      photoUri: row.photo_uri,
      rating: clampRating(row.rating),
      text: row.review_text,
      publishTime: row.publish_time,
      reviewUri: row.review_uri,
    })),
  }
}

function toSummaryFromPlace(place: FetchedPlace): GoogleReviewsSummary {
  return {
    placeName: place.placeName,
    rating: place.rating,
    reviewCount: place.reviewCount,
    mapsUri: place.mapsUri,
    reviews: place.reviews,
  }
}

/** Looks the listing up by name near Hisar and only accepts a name match for Dr. Khod. */
async function findPlaceId(apiKey: string): Promise<string | null> {
  const response = await fetch(`${PLACES_API}/places:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({
      textQuery: BUSINESS_QUERY,
      languageCode: "en",
      locationBias: { circle: { center: HISAR_CENTER, radius: 50000 } },
    }),
    cache: "no-store",
  })
  if (!response.ok) {
    throw new Error(`Place search request failed with status ${response.status}`)
  }

  const data = (await response.json()) as { places?: TextSearchPlace[] }
  const match = data.places?.find(
    (place) => place.id && /khod/i.test(place.displayName?.text ?? ""),
  )
  return match?.id ?? null
}

function timestampOf(value: string | null): number {
  if (!value) return -Infinity
  const timestamp = new Date(value).getTime()
  return Number.isNaN(timestamp) ? -Infinity : timestamp
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim()
}

function clampRating(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 0
  return Math.min(5, Math.max(0, Math.round(value)))
}

function toHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null
  const candidate = value.startsWith("//") ? `https:${value}` : value
  try {
    const url = new URL(candidate)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}
