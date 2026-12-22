import { categoryLabel, toneOf } from "@/lib/constants";
import { cn } from "@/components/ui/button";

export type TicketProps = {
  title: string;
  category: string;
  price: string;
  tone: string;
  handle: string;
  serial: string;
  format: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties;
};

/** Every drop is printed as a ticket: the main body, a perforation, and a price stub. */
export function Ticket({
  title,
  category,
  price,
  tone,
  handle,
  serial,
  format,
  size = "md",
  className,
  style,
}: TicketProps) {
  const t = toneOf(tone);
  return (
    <div
      className={cn(
        "ticket-notch @container relative flex w-full overflow-hidden rounded-[14px] shadow-[0_1px_0_rgba(0,0,0,.06),0_24px_50px_-28px_rgba(22,21,18,.45)]",
        size === "sm" && "aspect-[2.35/1]",
        size === "md" && "aspect-[2.2/1]",
        size === "lg" && "aspect-[2/1]",
        className,
      )}
      style={{
        background: t.bg,
        color: t.fg,
        ["--stub" as string]: "29%",
        ...style,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-overlay"
        style={{
          background:
            "radial-gradient(120% 90% at 10% 0%, rgba(255,255,255,.9), transparent 55%), repeating-linear-gradient(115deg, transparent 0 7px, rgba(0,0,0,.05) 7px 8px)",
        }}
      />

      <div
        className={cn(
          "relative flex min-w-0 flex-[71] flex-col justify-between gap-2 overflow-hidden",
          size === "sm" ? "p-4" : "p-5 sm:p-6",
        )}
      >
        <div className="label flex items-center gap-2 opacity-70">
          <span className="min-w-0 truncate">{categoryLabel(category)}</span>
          <span className="h-px w-4 shrink-0 bg-current opacity-50 @max-[340px]:hidden" />
          <span className="truncate @max-[340px]:hidden">{format}</span>
        </div>
        <h3
          className={cn(
            "font-serif-tight min-h-0 text-balance [overflow-wrap:anywhere]",
            size === "sm"
              ? "line-clamp-2 text-[clamp(15px,6.6cqw,24px)] @max-[300px]:line-clamp-1"
              : "line-clamp-3",
            size === "md" && "text-[clamp(20px,6.4cqw,36px)]",
            size === "lg" && "text-[clamp(24px,6.6cqw,52px)]",
          )}
        >
          {title}
        </h3>
        <div className="font-mono text-[11px] tracking-wide opacity-75">
          @{handle}
        </div>
      </div>

      <div className="perforation relative w-[2px] shrink-0 opacity-40" />

      <div
        className={cn(
          "relative flex flex-[29] flex-col items-start justify-between",
          size === "sm" ? "p-3.5" : "p-4 sm:p-5",
        )}
      >
        <span className="label opacity-70">Unlock</span>
        <span
          className={cn(
            "font-serif-tight",
            size === "sm"
              ? "text-[clamp(20px,8cqw,26px)]"
              : "text-[clamp(24px,7.4cqw,42px)]",
          )}
        >
          {price}
        </span>
        <div className="w-full">
          <div
            className="mb-1.5 h-5 w-full opacity-80"
            style={{
              background:
                "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 3px, currentColor 3px 5px, transparent 5px 6px, currentColor 6px 7px, transparent 7px 10px)",
            }}
          />
          <span className="font-mono text-[10px] tracking-widest opacity-70">
            {serial}
          </span>
        </div>
      </div>
    </div>
  );
}
