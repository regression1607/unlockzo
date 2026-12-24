import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded 1200×630 link preview: eyebrow, big title, footer line. */
export function ogCard({
  eyebrow,
  title,
  footer = "unlockzo.in",
}: {
  eyebrow: string;
  title: string;
  footer?: string;
}) {
  const size = title.length > 70 ? 58 : title.length > 45 ? 68 : 80;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#f2eee5",
        padding: 48,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderRadius: 32,
          background: "#161512",
          color: "#f2eee5",
          padding: "56px 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          <span style={{ color: "#e4472b" }}>{eyebrow}</span>
          <span style={{ opacity: 0.55 }}>Unlockzo</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: size,
            lineHeight: 1.05,
            letterSpacing: -1.5,
            maxWidth: 980,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            opacity: 0.7,
          }}
        >
          <span>{footer}</span>
          <span
            style={{
              display: "flex",
              background: "#e4472b",
              color: "#f2eee5",
              borderRadius: 999,
              padding: "10px 22px",
              fontSize: 22,
            }}
          >
            0% commission · UPI
          </span>
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
