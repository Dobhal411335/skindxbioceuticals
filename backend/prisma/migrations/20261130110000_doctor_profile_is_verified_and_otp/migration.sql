-- Add is_verified to doctor_profiles and doctor_registration_otps table for email OTP verification
ALTER TABLE "doctor_profiles"
  ADD COLUMN IF NOT EXISTS "is_verified" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "doctor_registration_otps" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "site_id" UUID NOT NULL,
  "email" TEXT NOT NULL,
  "otp_hash" TEXT NOT NULL,
  "attempt_count" INTEGER NOT NULL DEFAULT 0,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "verified_at" TIMESTAMP(3),
  "verification_token_hash" TEXT,
  "last_sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "doctor_registration_otps_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "doctor_registration_otps_site_id_email_key"
  ON "doctor_registration_otps"("site_id", "email");

CREATE INDEX IF NOT EXISTS "doctor_registration_otps_verification_token_hash_idx"
  ON "doctor_registration_otps"("verification_token_hash");
