-- CreateTable
CREATE TABLE "color_palette_configs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "site_id" UUID NOT NULL,
    "primary" TEXT NOT NULL DEFAULT '#287f79',
    "primary_hover" TEXT NOT NULL DEFAULT '#206a65',
    "primary_foreground" TEXT NOT NULL DEFAULT '#ffffff',
    "secondary" TEXT NOT NULL DEFAULT '#1d3b68',
    "secondary_foreground" TEXT NOT NULL DEFAULT '#ffffff',
    "background" TEXT NOT NULL DEFAULT '#ffffff',
    "surface" TEXT NOT NULL DEFAULT '#f6f7f8',
    "warm_cream" TEXT NOT NULL DEFAULT '#f5eee5',
    "soft_mint" TEXT NOT NULL DEFAULT '#e7f2ed',
    "foreground" TEXT NOT NULL DEFAULT '#17191c',
    "on_surface_muted" TEXT NOT NULL DEFAULT '#626a73',
    "border" TEXT NOT NULL DEFAULT '#e4e7eb',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "color_palette_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "color_palette_configs_site_id_key" ON "color_palette_configs"("site_id");

-- AddForeignKey
ALTER TABLE "color_palette_configs" ADD CONSTRAINT "color_palette_configs_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;
