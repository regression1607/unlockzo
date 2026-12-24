import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt =
  "Unlockzo — sell your notes, prompts and digital products with one link";

export default function Image() {
  return ogCard({
    eyebrow: "For creators",
    title: "Sell your notes, prompts and code",
    accent: "with one link.",
    subtitle:
      "Buyers pay by UPI straight into your own Razorpay. Free to start.",
  });
}
