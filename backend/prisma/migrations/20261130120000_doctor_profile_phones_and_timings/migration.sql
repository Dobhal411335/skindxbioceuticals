-- Add multiple phone numbers and weekly timing schedule to doctor_profiles
ALTER TABLE "doctor_profiles"
  ADD COLUMN IF NOT EXISTS "phones" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "timings" JSONB NOT NULL DEFAULT '[]'::jsonb;
