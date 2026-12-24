import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Unlockzo — free to start, 0% commission on every sale";

export default function Image() {
  return ogCard({
    eyebrow: "Pricing",
    title: "Start selling free.",
    accent: "We take 0%.",
    subtitle:
      "No card needed. Upgrade only when you're earning — we never take a cut.",
    chips: ["Free to start", "0% commission", "UPI"],
  });
}
