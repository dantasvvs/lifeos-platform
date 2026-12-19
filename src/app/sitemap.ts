import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

const PAGES = ["", "/sobre", "/funcionalidades", "/seguranca", "/planos", "/conheca", "/contato", "/cadastro", "/login", "/privacidade", "/termos"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({
    url: `${publicEnv.siteUrl}${p}`,
    changeFrequency: p === "" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/funcionalidades" || p === "/planos" ? 0.8 : 0.5,
  }));
}
