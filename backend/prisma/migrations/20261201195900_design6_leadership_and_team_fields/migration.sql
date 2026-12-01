-- AlterTable
ALTER TABLE "webpages"
  ADD COLUMN IF NOT EXISTS "design6_leadership_cards" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS "design6_team_mini_heading" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "design6_team_main_heading" TEXT NOT NULL DEFAULT '';
