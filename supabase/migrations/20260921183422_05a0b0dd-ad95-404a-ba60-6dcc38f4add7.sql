ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS wedding_dates JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.enquiries
SET wedding_dates = jsonb_build_array(jsonb_build_object('date', to_char(wedding_date, 'YYYY-MM-DD'), 'event', NULL))
WHERE wedding_dates = '[]'::jsonb;