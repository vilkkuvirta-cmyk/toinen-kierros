import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";
import { loadCatalog } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories } = await loadCatalog();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/pallot` },
    ...categories.filter((c) => !c.is_all).map((c) => ({ url: `${SITE_URL}/kategoria/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE_URL}/pallot/${p.slug}`, lastModified: p.updated_at })),
  ];
}
