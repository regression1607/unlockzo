import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "The Unlockzo blog — guides for Indian creators";

export default function Image() {
  return ogCard({
    eyebrow: "The Unlockzo blog",
    title: "Earn from what you",
    accent: "know.",
    subtitle:
      "Free guides for Indian creators: digital products, pricing, UPI, GST and growth.",
    chips: ["Free guides", "For Indian creators"],
    footer: "unlockzo.in/blog",
  });
}
