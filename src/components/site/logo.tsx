import Link from "next/link";
import { cn } from "@/components/ui/button";

export function Mark({
  className,
  open = false,
}: {
  className?: string;
  open?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 28 32"
      className={cn("h-7 w-auto", className)}
      aria-hidden
    >
      <path
        d={open ? "M8 14V9a6 6 0 0 1 11.6-2.2" : "M8 14V9a6 6 0 0 1 12 0v5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect
        x="2"
        y="13"
        width="24"
        height="18"
        rx="3.5"
        fill="var(--color-ember)"
      />
      <circle cx="14" cy="20.5" r="2.6" fill="var(--color-paper)" />
      <path d="M12.9 22.5h2.2l.7 4.5h-3.6z" fill="var(--color-paper)" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2 text-ink", className)}
      aria-label="Unlockzo home"
    >
      <Mark className="h-[26px] transition-transform duration-700 ease-expo group-hover:-rotate-6" />
      <span className="text-[19px] font-semibold tracking-[-0.04em]">
        unlock
        <span className="font-serif text-[22px] font-normal italic tracking-[-0.02em]">
          zo
        </span>
      </span>
    </Link>
  );
}
