import { ImageResponse } from "next/og";
import { categoryLabel, toneOf } from "@/lib/constants";
import { getPostByHandle } from "@/lib/data";
import { priceLabel } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A drop on Unlockzo";

/** The link preview that unfolds in WhatsApp, Telegram, X and LinkedIn — drawn as a ticket. */
export default async function Image({
  params,
}: {
  params: Promise<{ handle: string; slug: string }>;
}) {
  const { handle, slug } = await params;
  const found = await getPostByHandle(
    decodeURIComponent(handle).replace(/^@/, ""),
    slug,
  );
  const live = found && found.post.status === "live";
  const title = live ? found.post.title : "Unlockzo";
  const t = toneOf(live ? found.post.tone : "ink");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#f2eee5",
        padding: 56,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          borderRadius: 28,
          background: t.bg,
          color: t.fg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            flex: 71,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 52,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            {live ? categoryLabel(found.post.category) : "Unlock it"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 48 ? 58 : 72,
              lineHeight: 1.02,
              letterSpacing: -2,
              fontWeight: 600,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 26, opacity: 0.75 }}>
            {live ? `@${found.profile.handle}` : "unlockzo.in"}
          </div>
        </div>
        <div
          style={{
            width: 4,
            display: "flex",
            borderLeft: `4px dashed ${t.fg}`,
            opacity: 0.35,
          }}
        />
        <div
          style={{
            flex: 29,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 44,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            Unlock
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              letterSpacing: -3,
              fontWeight: 600,
            }}
          >
            {live ? priceLabel(found.post.pricePaise) : "₹"}
          </div>
          <div style={{ display: "flex", fontSize: 22, opacity: 0.7 }}>
            unlockzo.in
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
