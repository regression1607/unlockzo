import { COMPETITORS, getCompetitor } from "@/content/alternatives";
import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Unlockzo comparison";

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const c = getCompetitor((await params).slug);
  return ogCard({
    eyebrow: "Compare",
    title: c ? `The ${c.name} alternative for Indian creators` : "Unlockzo",
    footer: "unlockzo.in/alternatives",
  });
}
