import Link from "next/link";
import type { ReactNode } from "react";

/** Heading text → stable id for anchors and the table of contents. */
export const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .replace(/[*_`]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] };

export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of source.trim().split(/\n\s*\n/)) {
    const lines = chunk
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    const first = lines[0]!;
    if (first.startsWith("### ")) {
      blocks.push({ type: "h3", text: first.slice(4) });
      if (lines.length > 1)
        blocks.push(...parseBlocks(lines.slice(1).join("\n")));
    } else if (first.startsWith("## ")) {
      blocks.push({ type: "h2", text: first.slice(3) });
      if (lines.length > 1)
        blocks.push(...parseBlocks(lines.slice(1).join("\n")));
    } else if (lines.every((l) => /^[-*] /.test(l))) {
      blocks.push({ type: "ul", items: lines.map((l) => l.slice(2)) });
    } else if (lines.every((l) => /^\d+[.)] /.test(l))) {
      blocks.push({
        type: "ol",
        items: lines.map((l) => l.replace(/^\d+[.)] /, "")),
      });
    } else if (first.startsWith(">")) {
      blocks.push({
        type: "quote",
        text: lines.map((l) => l.replace(/^>\s?/, "")).join(" "),
      });
    } else {
      blocks.push({ type: "p", text: lines.join(" ") });
    }
  }
  return blocks;
}

export function headingsOf(source: string) {
  return parseBlocks(source)
    .filter((b): b is { type: "h2"; text: string } => b.type === "h2")
    .map((b) => ({ id: slugifyHeading(b.text), text: stripInline(b.text) }));
}

export const stripInline = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");

const INLINE =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, linkText, href, bold, italic, code] = m;
    if (linkText && href) {
      const internal = href.startsWith("/");
      out.push(
        internal ? (
          <Link key={key++} href={href} className="prose-link">
            {inline(linkText)}
          </Link>
        ) : (
          <a
            key={key++}
            href={href}
            target="_blank"
            rel="noopener"
            className="prose-link"
          >
            {inline(linkText)}
          </a>
        ),
      );
    } else if (bold)
      out.push(
        <strong key={key++} className="font-semibold text-ink">
          {inline(bold)}
        </strong>,
      );
    else if (italic) out.push(<em key={key++}>{italic}</em>);
    else if (code)
      out.push(
        <code
          key={key++}
          className="rounded bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {code}
        </code>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Prose({ source }: { source: string }) {
  return (
    <div className="text-[18px] leading-[1.75] text-ink/80">
      {parseBlocks(source).map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2
                key={i}
                id={slugifyHeading(b.text)}
                className="font-serif-tight mt-16 mb-5 scroll-mt-28 text-[clamp(30px,3.6vw,42px)] leading-[1.08] text-ink"
              >
                {inline(b.text)}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={i}
                className="mt-10 mb-3 text-[21px] font-medium leading-snug text-ink"
              >
                {inline(b.text)}
              </h3>
            );
          case "ul":
            return (
              <ul key={i} className="my-6 space-y-2.5 pl-1">
                {b.items.map((item, j) => (
                  <li key={j} className="relative pl-6">
                    <span
                      className="absolute top-[0.7em] left-0 h-1.5 w-1.5 rounded-full bg-ember"
                      aria-hidden
                    />
                    {inline(item)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="my-6 space-y-3 pl-1">
                {b.items.map((item, j) => (
                  <li key={j} className="relative pl-9">
                    <span
                      className="absolute top-[0.2em] left-0 font-mono text-[13px] text-ember"
                      aria-hidden
                    >
                      {String(j + 1).padStart(2, "0")}
                    </span>
                    {inline(item)}
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <aside
                key={i}
                className="my-8 rounded-2xl border-l-[3px] border-ember bg-ember/[0.06] px-6 py-5 text-[17px] text-ink/80"
              >
                {inline(b.text)}
              </aside>
            );
          default:
            return (
              <p key={i} className="my-5">
                {inline(b.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
