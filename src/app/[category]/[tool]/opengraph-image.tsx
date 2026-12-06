import { ogImage, OG_SIZE } from "@/lib/og";
import { categoryBySlug, toolBySlug, tools } from "@/lib/tools/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => tools.map((t) => ({ category: t.category, tool: t.slug }));

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const t = toolBySlug.get((await params).tool)!;
  return ogImage({ eyebrow: categoryBySlug.get(t.category)!.name, title: t.name, subtitle: t.intro });
}
