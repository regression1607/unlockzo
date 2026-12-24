import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt =
  "You make the content — start earning from it with Unlockzo. Free to start.";

export default function Image() {
  return ogCard({
    eyebrow: "For creators",
    title: "You make the content.",
    accent: "Start earning from it.",
    subtitle:
      "Sell your notes, prompts, sheets and code with one link. Fans pay by UPI, straight to you.",
    chips: ["Free to start", "0% commission", "UPI"],
  });
}
