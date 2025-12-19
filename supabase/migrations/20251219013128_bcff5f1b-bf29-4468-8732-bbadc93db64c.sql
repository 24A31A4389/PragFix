-- Create location_source enum
CREATE TYPE public.location_source AS ENUM ('qr', 'manual');

-- Add location_source column to issues table
ALTER TABLE public.issues ADD COLUMN location_source public.location_source NOT NULL DEFAULT 'manual';

-- Add comment for clarity
COMMENT ON COLUMN public.issues.location_source IS 'Indicates whether location was captured via QR code scan or manual entry';