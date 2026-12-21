"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Arrow, btn } from "@/components/ui/button";
import { Reveal, Words } from "@/components/ui/motion";
import { authClient } from "@/lib/auth-client";

const DEV_PASSWORD = "unlockzo-dev-only";

export function LoginPanel({
  next,
  google,
  devLogin,
  error,
}: {
  next: string;
  google: boolean;
  devLogin: boolean;
  error?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState(
    error ? "Sign-in didn't go through. Try again." : "",
  );

  const signInWithGoogle = () =>
    start(async () => {
      setMessage("");
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: next,
        errorCallbackURL: `/login?error=1&next=${encodeURIComponent(next)}`,
      });
      if (res.error)
        setMessage(res.error.message ?? "Couldn't reach Google. Try again.");
    });

  const devSignIn = (formData: FormData) =>
    start(async () => {
      setMessage("");
      const email = String(formData.get("email") ?? "")
        .trim()
        .toLowerCase();
      const name = email.split("@")[0] || "Test user";
      const signedIn = await authClient.signIn.email({
        email,
        password: DEV_PASSWORD,
      });
      if (signedIn.error) {
        const signedUp = await authClient.signUp.email({
          email,
          password: DEV_PASSWORD,
          name,
        });
        if (signedUp.error) {
          setMessage(signedUp.error.message ?? "Couldn't sign in");
          return;
        }
      }
      router.replace(next);
      router.refresh();
    });

  return (
    <div>
      <div className="label text-mute">Welcome</div>
      <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,64px)]">
        <Words text="Sign in to" />
        <br />
        <span className="italic">
          <Words text="Unlockzo." delay={0.12} />
        </span>
      </h1>
      <Reveal
        delay={0.2}
        className="mt-5 text-[16px] leading-relaxed text-ink/65"
      >
        One account to sell your work and to open everything you&apos;ve
        unlocked.
      </Reveal>

      <Reveal delay={0.3} className="mt-10 space-y-3">
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={!google || pending}
          className={btn("primary", "lg", "w-full justify-between pl-3")}
        >
          <span className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-paper">
              <GoogleG />
            </span>
            Continue with Google
          </span>
          <Arrow />
        </button>
        {!google && (
          <p className="text-[13px] text-mute">
            Google sign-in needs{" "}
            <code className="font-mono text-[12px]">GOOGLE_CLIENT_ID</code> and{" "}
            <code className="font-mono text-[12px]">GOOGLE_CLIENT_SECRET</code>{" "}
            in <code className="font-mono text-[12px]">.env.local</code>.
          </p>
        )}
      </Reveal>

      {devLogin && (
        <Reveal
          delay={0.38}
          className="mt-10 rounded-2xl border border-dashed border-ink/25 p-5"
        >
          <div className="label text-ember">Local testing only</div>
          <form action={devSignIn} className="mt-4 flex gap-2">
            <input
              name="email"
              type="email"
              required
              placeholder="you@test.dev"
              className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-transparent px-4 text-[14px] outline-none focus:border-ink"
            />
            <button className={btn("outline", "md")} disabled={pending}>
              Enter
            </button>
          </form>
          <p className="mt-3 text-[12px] text-mute">
            Turned on by <code className="font-mono">DEV_LOGIN=true</code>.
            Never available in production.
          </p>
        </Reveal>
      )}

      {message && (
        <p className="mt-6 text-[14px] text-ember-deep" role="alert">
          {message}
        </p>
      )}

      <p className="mt-12 text-[12px] leading-relaxed text-mute">
        By continuing you agree to the{" "}
        <Link className="underline" href="/legal/terms">
          Terms
        </Link>{" "}
        and{" "}
        <Link className="underline" href="/legal/privacy">
          Privacy policy
        </Link>
        .
      </p>
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
      />
    </svg>
  );
}
