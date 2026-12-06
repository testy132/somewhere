import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(); // the build date: pages only change when the site is rebuilt
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({ url: `${SITE.url}${path}`, lastModified, priority, changeFrequency });
  return [
    page("/", 1, "weekly"),
    page("/about/", 0.3, "yearly"),
    page("/contact/", 0.3, "yearly"),
    page("/privacy/", 0.2, "yearly"),
    page("/terms/", 0.2, "yearly"),
  ];
}
