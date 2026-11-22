import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/trabajo", "/personal", "/negocio", "/privacidad"].map((p) => ({ url: `${SITE_URL}${p}` }));
}
