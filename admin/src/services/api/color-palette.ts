import { apiClient } from "@/services/api/axios";
import { endpoints } from "@/services/api/endpoints";
import type { SiteCode } from "@/types/auth";
import type { ColorPaletteConfig, ColorPaletteDto } from "@/types/color-palette";

type ApiSuccess<T> = { success: true; message: string; data: T };

export async function fetchColorPalette(siteCode: SiteCode) {
  const { data } = await apiClient.get<ApiSuccess<ColorPaletteDto>>(
    endpoints.admin.colorPalette(siteCode),
  );
  return data.data;
}

export async function saveColorPalette(
  siteCode: SiteCode,
  payload: ColorPaletteConfig,
) {
  const { data } = await apiClient.put<ApiSuccess<ColorPaletteDto>>(
    endpoints.admin.colorPalette(siteCode),
    payload,
  );
  return data.data;
}
