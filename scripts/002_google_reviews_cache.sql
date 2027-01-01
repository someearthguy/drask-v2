-- Server-side cache of Google reviews, so the Places API is read at most twice a day
-- instead of on every page view. Only the server's service-role key touches these tables.
BEGIN;

CREATE TABLE IF NOT EXISTS public.google_reviews_cache (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  author_uri TEXT,
  photo_uri TEXT,
  rating SMALLINT NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  review_text TEXT NOT NULL,
  publish_time TIMESTAMPTZ,
  review_uri TEXT,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS google_reviews_cache_publish_time_idx
  ON public.google_reviews_cache (publish_time DESC NULLS LAST);

CREATE TABLE IF NOT EXISTS public.google_reviews_cache_state (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  place_id TEXT,
  place_name TEXT,
  rating NUMERIC(2, 1),
  review_count INTEGER,
  maps_uri TEXT,
  refreshed_at TIMESTAMPTZ,
  refresh_attempted_at TIMESTAMPTZ
);

ALTER TABLE public.google_reviews_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_reviews_cache_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.google_reviews_cache FROM anon, authenticated;
REVOKE ALL ON public.google_reviews_cache_state FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_reviews_cache TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_reviews_cache_state TO service_role;

INSERT INTO public.google_reviews_cache_state (id) VALUES (1)
  ON CONFLICT (id) DO NOTHING;

COMMIT;
