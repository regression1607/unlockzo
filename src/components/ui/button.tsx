import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Variant = "primary" | "ember" | "outline" | "ghost" | "paper";
type Size = "sm" | "md" | "lg";

/** Class string for buttons, so the same look works on <Link>, <a> and <button>. */
export function btn(
  variant: Variant = "primary",
  size: Size = "md",
  extra?: string,
) {
  return cn(
    "group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-medium",
    "transition-[color,background-color,border-color,transform,box-shadow] duration-500 ease-expo active:scale-[0.97]",
    "disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-9 px-4 text-[13px]",
    size === "md" && "h-11 px-5 text-[14px]",
    size === "lg" && "h-14 px-7 text-[15px]",
    variant === "primary" && "bg-ink text-paper hover:bg-ember",
    variant === "ember" && "bg-ember text-paper hover:bg-ink",
    variant === "paper" && "bg-paper text-ink hover:bg-ember hover:text-paper",
    variant === "outline" &&
      "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
    variant === "ghost" && "text-ink/70 hover:text-ink",
    extra,
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-block h-3.5 w-3.5 overflow-hidden",
        className,
      )}
      aria-hidden
    >
      <svg
        viewBox="0 0 14 14"
        className="absolute inset-0 transition-transform duration-500 ease-expo group-hover/btn:translate-x-[140%]"
      >
        <path
          d="M1 7h11M8 3l4 4-4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 14 14"
        className="absolute inset-0 -translate-x-[140%] transition-transform duration-500 ease-expo group-hover/btn:translate-x-0"
      >
        <path
          d="M1 7h11M8 3l4 4-4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}
