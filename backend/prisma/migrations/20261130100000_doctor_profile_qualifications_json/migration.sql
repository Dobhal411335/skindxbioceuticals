-- Replace individual text columns with dynamic rich-text qualification sections
ALTER TABLE "doctor_profiles"
  DROP COLUMN IF EXISTS "education",
  DROP COLUMN IF EXISTS "degree",
  DROP COLUMN IF EXISTS "work_history",
  DROP COLUMN IF EXISTS "work_days",
  ADD COLUMN IF NOT EXISTS "qualifications" JSONB NOT NULL DEFAULT '[]'::jsonb;
