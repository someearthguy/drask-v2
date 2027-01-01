import { unstable_cache } from "next/cache"

import { cleanEnvValue } from "@/lib/site-config"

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
const CACHE_SECONDS = 60 * 60 * 6
const BUSINESS_QUERY = "Dr. Anoop Singh Khod"
const HISAR_CENTER = { latitude: 29.1492, longitude: 75.7217 }
const FALLBACK_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Dr.+Anoop+Singh+Khod+Hisar"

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

/** A key is all that is required; the place ID is resolved by name when it is not set. */
export function hasGoogleReviewsConfig(): boolean {
  return Boolean(cleanEnvValue(process.env.GOOGLE_MAPS_API_KEY ?? ""))
}

export async function getGoogleReviews(): Promise<GoogleReviewsSummary | null> {
  const apiKey = cleanEnvValue(process.env.GOOGLE_MAPS_API_KEY ?? "")
  if (!apiKey) return null

  const placeId = cleanEnvValue(process.env.GOOGLE_PLACE_ID ?? "")

  try {
    return await fetchGoogleReviews(apiKey, placeId)
  } catch (error) {
    console.error(
      "[google-reviews] Could not load Google reviews:",
      error instanceof Error ? error.message : error,
    )
    return null
  }
}

// Next only caches GET requests, so the text-search fallback is cached by wrapping the whole load.
// Upstream failures throw so a broken response is never cached for six hours.
const fetchGoogleReviews = unstable_cache(
  async (apiKey: string, placeId: string): Promise<GoogleReviewsSummary | null> => {
    const resolvedPlaceId = placeId || (await findPlaceId(apiKey))
    if (!resolvedPlaceId) return null

    const response = await fetch(
      `${PLACES_API}/places/${encodeURIComponent(resolvedPlaceId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "id,displayName,rating,userRatingCount,googleMapsUri,reviews",
        },
        cache: "no-store",
      },
    )
    if (!response.ok) {
      throw new Error(`Place details request failed with status ${response.status}`)
    }

    const place = (await response.json()) as PlaceResult
    const reviews = (place.reviews ?? []).flatMap((review, index) => {
      const text = collapseWhitespace(review.text?.text ?? review.originalText?.text ?? "")
      if (!text) return []
      return [
        {
          id: review.name ?? `${resolvedPlaceId}-${index}`,
          author: review.authorAttribution?.displayName?.trim() || "Google user",
          authorUri: toHttpsUrl(review.authorAttribution?.uri),
          photoUri: toHttpsUrl(review.authorAttribution?.photoUri),
          rating: clampRating(review.rating),
          text,
          publishTime: review.publishTime ?? null,
          reviewUri: toHttpsUrl(review.googleMapsUri),
        } satisfies GoogleReview,
      ]
    })

    if (reviews.length === 0) return null

    return {
      placeName: place.displayName?.text ?? null,
      rating: typeof place.rating === "number" ? place.rating : null,
      reviewCount:
        typeof place.userRatingCount === "number" ? place.userRatingCount : null,
      mapsUri: toHttpsUrl(place.googleMapsUri) ?? FALLBACK_MAPS_URL,
      reviews,
    }
  },
  ["google-reviews"],
  { revalidate: CACHE_SECONDS },
)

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

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim()
}

function clampRating(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 0
  return Math.min(5, Math.max(0, Math.round(value)))
}

function toHttpsUrl(value: string | undefined): string | null {
  if (!value) return null
  const candidate = value.startsWith("//") ? `https:${value}` : value
  try {
    const url = new URL(candidate)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}
