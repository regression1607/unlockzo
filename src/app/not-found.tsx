import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { Arrow, btn } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <Logo />
      <div className="mx-auto my-auto max-w-[640px] py-20 text-center">
        <div className="label text-mute">404 · nothing behind this door</div>
        <h1 className="font-serif-tight mt-6 text-[clamp(56px,10vw,132px)]">
          Wrong <span className="italic text-ember">key.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[40ch] text-[16px] text-ink/65">
          This link doesn&apos;t open anything. The creator may have renamed or
          removed it — try their card instead.
        </p>
        <Link href="/" className={btn("primary", "lg", "mt-10")}>
          Back to Unlockzo <Arrow />
        </Link>
      </div>
    </main>
  );
}
