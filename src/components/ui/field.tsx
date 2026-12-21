"use client";

import { cn } from "@/components/ui/button";

const inputBase =
  "w-full border-0 border-b border-ink/20 bg-transparent px-0 pt-1 pb-2.5 text-[16px] text-ink outline-none transition-colors duration-300 placeholder:text-ink/30 focus:border-ink";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="label flex items-center justify-between text-mute">
        {label}
        {hint && <span className="normal-case tracking-normal">{hint}</span>}
      </span>
      <span className="mt-2 block">{children}</span>
      {error && (
        <span className="mt-1.5 block text-[13px] text-ember-deep" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        inputBase,
        "min-h-24 resize-none leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export function Prefixed({
  prefix,
  children,
}: {
  prefix: string;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-baseline border-b border-ink/20 transition-colors focus-within:border-ink [&_input]:border-0">
      <span className="shrink-0 pr-1 font-mono text-[14px] text-mute">
        {prefix}
      </span>
      {children}
    </span>
  );
}

export function SectionTitle({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-4 border-t border-ink/10 pt-6">
      <span className="font-mono text-[11px] text-mute">{n}</span>
      <div>
        <h2 className="font-serif text-[28px] leading-none">{title}</h2>
        {children && <p className="mt-2 text-[14px] text-mute">{children}</p>}
      </div>
    </div>
  );
}
