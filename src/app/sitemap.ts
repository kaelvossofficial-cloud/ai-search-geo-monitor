import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://citera-geo-monitor.vercel.app";
  return [
    { url: base, lastModified: new Date(), priority: 1 },
    { url: `${base}/onboarding`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/app`, lastModified: new Date(), priority: 0.9 },
  ];
}
