import { categoryLabel } from "@/lib/constants";
import { getPostByHandle } from "@/lib/data";
import { ensureConnected } from "@/lib/mongo";
import { priceLabel } from "@/lib/format";
import { dropOg, ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A drop on Unlockzo";

/** The link preview that unfolds in WhatsApp, Telegram, X and LinkedIn — drawn as a ticket. */
export default async function Image({
  params,
}: {
  params: Promise<{ handle: string; slug: string }>;
}) {
  const { handle, slug } = await params;
  try {
    await ensureConnected();
    const found = await getPostByHandle(
      decodeURIComponent(handle).replace(/^@/, "").toLowerCase(),
      slug,
    );
    if (found && found.post.status === "live") {
      const { post, profile } = found;
      return await dropOg({
        title: post.title,
        category: categoryLabel(post.category),
        price: post.pricePaise > 0 ? priceLabel(post.pricePaise) : "Free",
        free: post.pricePaise === 0,
        tone: post.tone,
        creatorName: profile.name,
        creatorHandle: profile.handle,
        creatorImage: profile.image,
      });
    }
  } catch (error) {
    // A preview must never fail — fall back to the brand card.
    console.error("drop og image", error);
  }
  return ogCard({
    eyebrow: "Unlockzo",
    title: "Sell what you know",
    accent: "with one link.",
  });
}
