import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://noxygamer.no";

export default function robots(): MetadataRoute.Robots {
  // Stengt for søkemotorer til lansering (NEXT_PUBLIC_ALLOW_INDEXING=true åpner).
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/favoritter"] }, sitemap: `${SITE}/sitemap.xml` };
}
