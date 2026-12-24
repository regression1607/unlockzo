import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { toneOf } from "@/lib/constants";

/** 1200×630 — the size WhatsApp, LinkedIn, X, Facebook, Telegram and Slack all crop well. */
export const OG_SIZE = { width: 1200, height: 630 };

const PAPER = "#f2eee5";
const INK = "#161512";
const EMBER = "#e4472b";

type OgFont = {
  name: string;
  data: Buffer;
  style: "normal" | "italic";
  weight: 400 | 600;
};

let fontsPromise: Promise<OgFont[]> | null = null;

/**
 * Bundled fonts (OFL, src/assets/fonts): Inter Tight for body text and ₹, Instrument Serif
 * for headlines. Inter Tight comes first so it's the default family.
 */
function fonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const load = async (
    file: string,
    name: string,
    weight: 400 | 600,
    style: "normal" | "italic" = "normal",
  ): Promise<OgFont> => ({
    name,
    weight,
    style,
    data: await readFile(join(dir, file)),
  });
  fontsPromise ??= Promise.all([
    load("InterTight-latin-400.woff", "Inter Tight", 400),
    load("InterTight-latin-600.woff", "Inter Tight", 600),
    // Separate family name: same-named fonts aren't used as glyph fallbacks (₹ lives here).
    load("InterTight-latin-ext-400.woff", "Inter Tight Ext", 400),
    load("InterTight-latin-ext-600.woff", "Inter Tight Ext", 600),
    load("InstrumentSerif-Regular.ttf", "Instrument Serif", 400),
    load("InstrumentSerif-Italic.ttf", "Instrument Serif", 400, "italic"),
  ]);
  return fontsPromise;
}

const SERIF = "Instrument Serif";

/** Headline as word-by-word flex items so wrapping looks like normal text. ₹ falls back to sans. */
function Headline({
  title,
  accent,
  size,
  color,
  accentColor = EMBER,
  maxWidth = 1040,
}: {
  title: string;
  accent?: string;
  size: number;
  color?: string;
  accentColor?: string;
  maxWidth?: number;
}) {
  const words = [
    ...title.split(/\s+/).map((w) => ({ w, accent: false })),
    ...(accent ? accent.split(/\s+/).map((w) => ({ w, accent: true })) : []),
  ].filter((x) => x.w);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        maxWidth,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: -1.5,
        color,
      }}
    >
      {words.map(({ w, accent: a }, i) => (
        <span
          key={i}
          style={{
            display: "flex",
            marginRight: size * 0.24,
            fontFamily: w.includes("₹") ? "Inter Tight Ext" : SERIF,
            fontStyle: a && !w.includes("₹") ? "italic" : "normal",
            fontSize: w.includes("₹") ? size * 0.82 : size,
            color: a ? accentColor : color,
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
}

async function render(node: React.ReactElement) {
  return new ImageResponse(node, { ...OG_SIZE, fonts: await fonts() });
}

/** Remote avatar as a data URL; null if it can't be fetched quickly (never break the image). */
async function avatarData(url: string | null | undefined) {
  if (!url) return null;
  try {
    // Google avatars take a size suffix; "-rj" forces a small JPEG (default can be an animated
    // GIF or WebP, which the renderer can't use).
    const src = url.includes("googleusercontent.com")
      ? url.replace(/=s\d+(-[a-z]+)*$/, "") + "=s400-c-rj"
      : url;
    const res = await fetch(src, { signal: AbortSignal.timeout(2500) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(png|jpe?g)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > 1_500_000) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "U";

const titleSize = (t: string, big = 92) =>
  t.length > 80
    ? big * 0.6
    : t.length > 56
      ? big * 0.7
      : t.length > 36
        ? big * 0.84
        : big;

function Lock({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill={INK} />
      <path
        d="M10.5 15v-4a5.5 5.5 0 0 1 11 0v4"
        fill="none"
        stroke={PAPER}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="7" y="14" width="18" height="13" rx="3" fill={EMBER} />
      <circle cx="16" cy="19.5" r="2" fill={PAPER} />
      <path d="M15.1 21h1.8l.5 3.2h-2.8z" fill={PAPER} />
    </svg>
  );
}

function Brand({ color = INK }: { color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Lock />
      <div
        style={{
          display: "flex",
          fontSize: 34,
          letterSpacing: -0.5,
          color,
          fontWeight: 600,
        }}
      >
        unlock
        <span
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 400,
          }}
        >
          zo
        </span>
      </div>
    </div>
  );
}

function Chip({
  children,
  tone = "ember",
}: {
  children: React.ReactNode;
  tone?: "ember" | "ink" | "paper";
}) {
  const styles = {
    ember: { background: EMBER, color: PAPER },
    ink: { background: INK, color: PAPER },
    paper: { background: "rgba(22,21,18,.07)", color: INK },
  }[tone];
  return (
    <div
      style={{
        display: "flex",
        borderRadius: 999,
        padding: "12px 24px",
        fontSize: 24,
        ...styles,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Generic page card: brand row, eyebrow, big serif headline (optional italic ember tail),
 * subtitle and chips. Used for home, pricing, blog, comparisons and legal pages.
 */
export function ogCard({
  eyebrow,
  title,
  accent,
  subtitle,
  chips = ["0% commission", "UPI checkout"],
  footer = "unlockzo.in",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle?: string;
  chips?: string[];
  footer?: string;
}) {
  const size = titleSize(`${title} ${accent ?? ""}`);
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: PAPER,
        color: INK,
        padding: "56px 72px",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -120,
          width: 420,
          height: 420,
          borderRadius: 999,
          background: EMBER,
          opacity: 0.12,
          display: "flex",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Brand />
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: EMBER,
          }}
        >
          {eyebrow}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Headline title={title} accent={accent} size={size} />
        {subtitle && (
          <div
            style={{
              display: "flex",
              fontSize: 28,
              lineHeight: 1.35,
              color: "rgba(22,21,18,.65)",
              maxWidth: 960,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          {chips.map((c, i) => (
            <Chip key={c} tone={i === 0 ? "ember" : "paper"}>
              {c}
            </Chip>
          ))}
        </div>
        <div
          style={{ display: "flex", fontSize: 26, color: "rgba(22,21,18,.55)" }}
        >
          {footer}
        </div>
      </div>
    </div>,
  );
}

/** A creator's public card: photo, name, headline and how many drops they sell. */
export async function creatorOg(input: {
  name: string;
  handle: string;
  headline: string;
  image: string | null;
  tone: string;
  drops: number;
}) {
  const t = toneOf(input.tone);
  const avatar = await avatarData(input.image);
  const nameSize = input.name.length > 22 ? 76 : 96;
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: PAPER,
        padding: 48,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          borderRadius: 36,
          background: t.bg,
          color: t.fg,
          padding: "52px 60px",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            Creator card
          </div>
          <Lock size={48} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              width={190}
              height={190}
              alt=""
              style={{
                borderRadius: 999,
                objectFit: "cover",
                border: `6px solid ${t.fg}`,
              }}
            />
          ) : (
            <div
              style={{
                width: 190,
                height: 190,
                borderRadius: 999,
                background: t.fg,
                color: t.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SERIF,
                fontSize: 96,
              }}
            >
              {initials(input.name)}
            </div>
          )}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              maxWidth: 760,
            }}
          >
            <div
              style={{
                display: "flex",
                fontFamily: SERIF,
                fontSize: nameSize,
                lineHeight: 1,
                letterSpacing: -1.5,
              }}
            >
              {input.name}
            </div>
            <div style={{ display: "flex", fontSize: 30, opacity: 0.75 }}>
              @{input.handle}
            </div>
            {input.headline && (
              <div
                style={{
                  display: "flex",
                  fontSize: 30,
                  lineHeight: 1.3,
                  marginTop: 8,
                }}
              >
                {input.headline.slice(0, 90)}
              </div>
            )}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, opacity: 0.8 }}>
            unlockzo.in/{input.handle}
          </div>
          <div
            style={{
              display: "flex",
              borderRadius: 999,
              padding: "14px 28px",
              fontSize: 26,
              background: t.fg,
              color: t.bg,
            }}
          >
            {input.drops > 0
              ? `${input.drops} ${input.drops === 1 ? "drop" : "drops"} · tap to unlock →`
              : "See my drops →"}
          </div>
        </div>
      </div>
    </div>,
  );
}

/** A drop as a ticket: category, title, creator, and the price on the stub. */
export async function dropOg(input: {
  title: string;
  category: string;
  price: string;
  free: boolean;
  tone: string;
  creatorName: string;
  creatorHandle: string;
  creatorImage: string | null;
}) {
  const t = toneOf(input.tone);
  const avatar = await avatarData(input.creatorImage);
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: PAPER,
        padding: 48,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          borderRadius: 32,
          background: t.bg,
          color: t.fg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            flex: 70,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "50px 56px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Lock size={40} />
            <div
              style={{
                display: "flex",
                fontSize: 22,
                letterSpacing: 5,
                textTransform: "uppercase",
                opacity: 0.75,
              }}
            >
              {input.category}
            </div>
          </div>
          <Headline
            title={input.title}
            size={titleSize(input.title, 88)}
            maxWidth={700}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                width={56}
                height={56}
                alt=""
                style={{ borderRadius: 999, objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 999,
                  background: t.fg,
                  color: t.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                }}
              >
                {initials(input.creatorName)}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 26 }}>
                {input.creatorName}
              </div>
              <div style={{ display: "flex", fontSize: 22, opacity: 0.7 }}>
                @{input.creatorHandle}
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            width: 0,
            display: "flex",
            borderLeft: `4px dashed ${t.fg}`,
            opacity: 0.35,
          }}
        />
        <div
          style={{
            flex: 30,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "flex-start",
            padding: "50px 40px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: 0.75,
            }}
          >
            {input.free ? "Free" : "Unlock"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: input.price.length > 6 ? 64 : 84,
              letterSpacing: -2,
              fontWeight: 600,
            }}
          >
            {input.price}
          </div>
          <div
            style={{
              display: "flex",
              borderRadius: 999,
              padding: "12px 22px",
              fontSize: 22,
              background: t.fg,
              color: t.bg,
            }}
          >
            {input.free ? "Get it free →" : "UPI · instant →"}
          </div>
        </div>
      </div>
    </div>,
  );
}
