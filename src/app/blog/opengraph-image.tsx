import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Making content but not earning? Free guides from Unlockzo";

export default function Image() {
  return ogCard({
    eyebrow: "The Unlockzo blog",
    title: "Making content but not earning?",
    accent: "Start here.",
    subtitle:
      "Free guides for Indian creators: what to sell, how to price it, UPI, GST and growth.",
    chips: ["Free guides", "For Indian creators"],
    footer: "unlockzo.in/blog",
  });
}
