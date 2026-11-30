import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/trabajo", "/personal", "/negocio", "/negocio/evento", "/privacidad", "/creditos"].map((p) => ({ url: `${SITE_URL}${p}` }));
}
