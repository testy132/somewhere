import { ogImage, OG_SIZE } from "@/lib/og";
import { calcBySlug, CALCS } from "@/lib/calculators";

export const dynamic = "force-static";
export const dynamicParams = false;
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => CALCS.map((c) => ({ calc: c.slug }));

export default async function Image({ params }: { params: Promise<{ calc: string }> }) {
  const c = calcBySlug.get((await params).calc)!;
  return ogImage({ eyebrow: "Free finance calculator", title: c.name, subtitle: c.intro });
}
