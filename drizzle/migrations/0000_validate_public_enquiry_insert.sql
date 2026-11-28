DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON public.enquiries;

CREATE POLICY "Valid enquiry submissions only"
ON public.enquiries
FOR INSERT
TO anon, authenticated
WITH CHECK (
  pg_catalog.length(pg_catalog.btrim(name)) BETWEEN 1 AND 120
  AND pg_catalog.length(pg_catalog.btrim(phone)) BETWEEN 8 AND 30
  AND pg_catalog.length(pg_catalog.regexp_replace(phone, '[^0-9]', '', 'g')) >= 10
  AND pg_catalog.length(email) BETWEEN 1 AND 255
  AND email = pg_catalog.btrim(email)
  AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  AND (partner_name IS NULL OR (partner_name = pg_catalog.btrim(partner_name) AND pg_catalog.length(partner_name) <= 120))
  AND location IN ('Kerala', 'Bangalore', 'Dubai', 'Other')
  AND (location <> 'Other' OR pg_catalog.length(pg_catalog.btrim(COALESCE(other_location, ''))) BETWEEN 1 AND 120)
  AND (other_location IS NULL OR (other_location = pg_catalog.btrim(other_location) AND pg_catalog.length(other_location) <= 120))
  AND COALESCE(pg_catalog.cardinality(services), 0) <= 8
  AND pg_catalog.array_position(services, NULL) IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.unnest(services) AS service(value)
    WHERE service.value <> pg_catalog.btrim(service.value)
       OR pg_catalog.length(service.value) > 40
  )
  AND (message IS NULL OR (message = pg_catalog.btrim(message) AND pg_catalog.length(message) <= 2000))
  AND (venue_name IS NULL OR (venue_name = pg_catalog.btrim(venue_name) AND pg_catalog.length(venue_name) <= 200))
  AND (venue_lat IS NULL OR venue_lat BETWEEN -90 AND 90)
  AND (venue_lng IS NULL OR venue_lng BETWEEN -180 AND 180)
  AND ((venue_lat IS NULL) = (venue_lng IS NULL))
  AND (
    venue_map_link IS NULL
    OR (
      pg_catalog.length(venue_map_link) <= 500
      AND venue_map_link = pg_catalog.btrim(venue_map_link)
      AND (venue_map_link = '' OR venue_map_link ~* '^https://')
    )
  )
  AND CASE
    WHEN pg_catalog.jsonb_typeof(wedding_dates) = 'array' THEN
      CASE
        WHEN pg_catalog.jsonb_array_length(wedding_dates) BETWEEN 1 AND 10 THEN
          wedding_dates -> 0 ->> 'date' = pg_catalog.to_char(wedding_date, 'YYYY-MM-DD')
          AND NOT EXISTS (
            SELECT 1
            FROM pg_catalog.jsonb_array_elements(wedding_dates) AS day(value)
            WHERE pg_catalog.jsonb_typeof(day.value) <> 'object'
               OR pg_catalog.jsonb_typeof(day.value -> 'date') IS DISTINCT FROM 'string'
               OR (day.value ->> 'date') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
               OR (
                 day.value ? 'event'
                 AND pg_catalog.jsonb_typeof(day.value -> 'event') NOT IN ('string', 'null')
               )
               OR pg_catalog.length(COALESCE(day.value ->> 'event', '')) > 60
          )
        ELSE false
      END
    ELSE false
  END
);