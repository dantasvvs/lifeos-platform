import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/", "/auth/", "/redefinir-senha"] }],
    sitemap: `${publicEnv.siteUrl}/sitemap.xml`,
  };
}
