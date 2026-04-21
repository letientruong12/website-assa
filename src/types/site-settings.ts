export interface SiteSettingsPayload {
  branding: {
    appName: string;
    tagline: string;
  };
  theme: {
    /** ví dụ oklch(...) hoặc #hex */
    primary: string;
  };
  features: {
    docChat: boolean;
    contentGen: boolean;
    showPricing: boolean;
  };
}

export const defaultSiteSettings: SiteSettingsPayload = {
  branding: {
    appName: "WebsiteAI",
    tagline: "Trợ lý tài liệu & Content",
  },
  theme: {
    primary: "oklch(0.78 0.16 88)",
  },
  features: {
    docChat: true,
    contentGen: true,
    showPricing: true,
  },
};

export function mergeSiteSettings(raw: unknown): SiteSettingsPayload {
  const d = defaultSiteSettings;
  if (!raw || typeof raw !== "object") return d;
  const o = raw as Record<string, unknown>;
  const branding = (o.branding as Record<string, unknown>) ?? {};
  const theme = (o.theme as Record<string, unknown>) ?? {};
  const features = (o.features as Record<string, unknown>) ?? {};
  return {
    branding: {
      appName: typeof branding.appName === "string" ? branding.appName : d.branding.appName,
      tagline: typeof branding.tagline === "string" ? branding.tagline : d.branding.tagline,
    },
    theme: {
      primary: typeof theme.primary === "string" ? theme.primary : d.theme.primary,
    },
    features: {
      docChat: typeof features.docChat === "boolean" ? features.docChat : d.features.docChat,
      contentGen: typeof features.contentGen === "boolean" ? features.contentGen : d.features.contentGen,
      showPricing: typeof features.showPricing === "boolean" ? features.showPricing : d.features.showPricing,
    },
  };
}
