export const ADMIN_REFRESH_STORAGE_KEY = "skindx_admin_refresh_token";

let accessToken: string | null = null;

export const tokenStore = {
  getAccessToken(): string | null {
    return accessToken;
  },
  setAccessToken(token: string | null): void {
    accessToken = token;
  },
  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(ADMIN_REFRESH_STORAGE_KEY);
    if (stored) return stored;

    // Migrate legacy per-tab sessionStorage token so existing sessions stay signed in.
    const legacy = sessionStorage.getItem(ADMIN_REFRESH_STORAGE_KEY);
    if (legacy) {
      localStorage.setItem(ADMIN_REFRESH_STORAGE_KEY, legacy);
      sessionStorage.removeItem(ADMIN_REFRESH_STORAGE_KEY);
      return legacy;
    }
    return null;
  },
  setRefreshToken(token: string | null): void {
    if (typeof window === "undefined") return;
    if (!token) {
      localStorage.removeItem(ADMIN_REFRESH_STORAGE_KEY);
      sessionStorage.removeItem(ADMIN_REFRESH_STORAGE_KEY);
      return;
    }
    localStorage.setItem(ADMIN_REFRESH_STORAGE_KEY, token);
  },
  clear(): void {
    accessToken = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem(ADMIN_REFRESH_STORAGE_KEY);
      sessionStorage.removeItem(ADMIN_REFRESH_STORAGE_KEY);
    }
  },
};
