import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Unlockzo pricing — 0% commission, plans from ₹59 a month";

export default function Image() {
  return ogCard({
    eyebrow: "Pricing",
    title: "0% commission.",
    accent: "From ₹59.",
    subtitle:
      "Free to start · ₹59 · ₹199 · ₹599 a month. Keep every rupee you earn.",
    chips: ["0% commission", "Free plan", "UPI"],
  });
}
