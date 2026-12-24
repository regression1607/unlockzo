import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt =
  "Compare Unlockzo with Gumroad, Topmate, Stan Store and more";

export default function Image() {
  return ogCard({
    eyebrow: "Compare",
    title: "Gumroad, Topmate, Stan —",
    accent: "or 0% commission?",
    subtitle: "Fees, UPI and payouts compared for Indian creators.",
    chips: ["Honest comparison", "Sources linked"],
    footer: "unlockzo.in/alternatives",
  });
}
