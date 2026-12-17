import type { MetadataRoute } from "next";
import config from "@/site.config.json";
import { getPageData } from "@/lib/page-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${config.url}/` },
    ...getPageData().exhausts.map(({ slug }) => ({ url: `${config.url}/sound/${slug}/` })),
  ];
}
