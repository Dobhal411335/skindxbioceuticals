import { apiClient } from "@/services/api/axios";
import { endpoints } from "@/services/api/endpoints";
import type { SiteCode } from "@/types/auth";
import type {
  NavbarConfigDto,
  NavbarSectionDto,
  NavbarSectionPayload,
  NavbarVariant,
} from "@/types/manage-navbar";

interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

type MediaUploadResponse = {
  media: { id: string; url: string; publicId?: string | null };
  result: { publicId: string; url?: string; secureUrl?: string };
};

export async function fetchNavbarConfig(
  siteCode: SiteCode,
): Promise<NavbarConfigDto> {
  const { data } = await apiClient.get<ApiSuccess<NavbarConfigDto>>(
    endpoints.admin.navbarConfig(siteCode),
  );
  return data.data;
}

export async function updateNavbarConfig(
  siteCode: SiteCode,
  activeVariant: NavbarVariant,
): Promise<NavbarConfigDto> {
  const { data } = await apiClient.put<ApiSuccess<NavbarConfigDto>>(
    endpoints.admin.navbarConfig(siteCode),
    { activeVariant },
  );
  return data.data;
}

export async function fetchNavbarSections(
  siteCode: SiteCode,
  variant?: NavbarVariant,
): Promise<NavbarSectionDto[]> {
  const { data } = await apiClient.get<ApiSuccess<NavbarSectionDto[]>>(
    endpoints.admin.navbarSections(siteCode),
    variant ? { params: { variant } } : undefined,
  );
  return data.data;
}

export async function createNavbarSection(
  siteCode: SiteCode,
  body: NavbarSectionPayload,
): Promise<NavbarSectionDto> {
  const { data } = await apiClient.post<ApiSuccess<NavbarSectionDto>>(
    endpoints.admin.navbarSections(siteCode),
    body,
  );
  return data.data;
}

export async function updateNavbarSection(
  siteCode: SiteCode,
  sectionId: string,
  body: NavbarSectionPayload,
): Promise<NavbarSectionDto> {
  const { data } = await apiClient.put<ApiSuccess<NavbarSectionDto>>(
    endpoints.admin.navbarSection(siteCode, sectionId),
    body,
  );
  return data.data;
}

export async function patchNavbarSectionActive(
  siteCode: SiteCode,
  sectionId: string,
  active: boolean,
): Promise<NavbarSectionDto> {
  const { data } = await apiClient.patch<ApiSuccess<NavbarSectionDto>>(
    endpoints.admin.navbarSection(siteCode, sectionId),
    { active },
  );
  return data.data;
}

export async function deleteNavbarSection(
  siteCode: SiteCode,
  sectionId: string,
): Promise<void> {
  await apiClient.delete(endpoints.admin.navbarSection(siteCode, sectionId));
}

export async function uploadNavbarIcon(
  siteCode: SiteCode,
  file: File,
): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<ApiSuccess<MediaUploadResponse>>(
    endpoints.media.uploadImage,
    formData,
    {
      params: {
        siteCode,
        feature: "navbar",
      },
      headers: { "Content-Type": "multipart/form-data" },
    },
  );

  const url =
    data.data.media.url ||
    data.data.result.url ||
    data.data.result.secureUrl ||
    "";
  const publicId =
    data.data.result.publicId || data.data.media.publicId || "";
  return { url, publicId };
}
