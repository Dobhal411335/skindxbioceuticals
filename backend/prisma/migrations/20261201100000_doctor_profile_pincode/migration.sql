-- Add pincode column to doctor_profiles
ALTER TABLE "doctor_profiles"
  ADD COLUMN IF NOT EXISTS "pincode" TEXT NOT NULL DEFAULT '';
