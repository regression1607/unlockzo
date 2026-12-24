import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Why give a platform a cut of every sale? Unlockzo takes 0%";

export default function Image() {
  return ogCard({
    eyebrow: "Compare",
    title: "Why give away a cut of every sale?",
    accent: "We take 0%.",
    subtitle:
      "Gumroad, Topmate, Stan and more — fees, UPI and payouts compared.",
    chips: ["Free to start", "0% commission"],
    footer: "unlockzo.in/alternatives",
  });
}
