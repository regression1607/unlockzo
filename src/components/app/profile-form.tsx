"use client";

import { motion } from "motion/react";
import { useActionState, useEffect, useState } from "react";
import {
  checkHandle,
  saveProfile,
  type ProfileFormState,
} from "@/actions/profile";
import { CreatorCard } from "@/components/creator-card";
import { Arrow, btn, cn } from "@/components/ui/button";
import {
  Field,
  Input,
  Prefixed,
  SectionTitle,
  Textarea,
} from "@/components/ui/field";
import { TONES, TONE_IDS } from "@/lib/constants";

export type ProfileDefaults = {
  name: string;
  handle: string;
  headline: string;
  bio: string;
  location: string;
  phone: string;
  showPhone: boolean;
  tone: string;
  links: {
    youtube?: string;
    instagram?: string;
    x?: string;
    telegram?: string;
    website?: string;
  };
  image: string | null;
  drops: number;
  since: string;
};

const SOCIALS = [
  { key: "youtube", label: "YouTube", placeholder: "youtube.com/@yourchannel" },
  { key: "instagram", label: "Instagram", placeholder: "instagram.com/you" },
  { key: "x", label: "X / Twitter", placeholder: "x.com/you" },
  { key: "telegram", label: "Telegram", placeholder: "t.me/yourgroup" },
  { key: "website", label: "Website", placeholder: "yoursite.com" },
] as const;

export function ProfileForm({
  defaults,
  next,
  submitLabel,
}: {
  defaults: ProfileDefaults;
  next: string;
  submitLabel: string;
}) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(
    saveProfile,
    {},
  );
  const [v, setV] = useState(defaults);
  const [checked, setChecked] = useState<{
    handle: string;
    ok: boolean;
    message: string;
  } | null>(null);
  const errors = state.errors ?? {};

  const set = <K extends keyof ProfileDefaults>(
    key: K,
    value: ProfileDefaults[K],
  ) => setV((prev) => ({ ...prev, [key]: value }));

  const handleChanged = Boolean(v.handle) && v.handle !== defaults.handle;
  const handleStatus =
    handleChanged && checked?.handle === v.handle ? checked : null;

  useEffect(() => {
    if (!handleChanged) return;
    const handle = v.handle;
    const t = setTimeout(
      () => checkHandle(handle).then((r) => setChecked({ handle, ...r })),
      350,
    );
    return () => clearTimeout(t);
  }, [v.handle, handleChanged]);

  return (
    <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
      <form action={action} className="space-y-12">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="tone" value={v.tone} />

        <section className="space-y-7">
          <SectionTitle n="01" title="You" />
          <div className="grid gap-7 sm:grid-cols-2">
            <Field label="Full name" error={errors.name}>
              <Input
                name="name"
                value={v.name}
                onChange={(e) => set("name", e.target.value)}
                required
                maxLength={60}
                autoComplete="name"
              />
            </Field>
            <Field
              label="Handle"
              error={errors.handle}
              hint={
                handleStatus && (
                  <span
                    className={
                      handleStatus.ok ? "text-moss" : "text-ember-deep"
                    }
                  >
                    {handleStatus.message}
                  </span>
                )
              }
            >
              <Prefixed prefix="unlockzo.in/">
                <Input
                  name="handle"
                  value={v.handle}
                  onChange={(e) =>
                    set(
                      "handle",
                      e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ""),
                    )
                  }
                  required
                  minLength={3}
                  maxLength={24}
                  autoCapitalize="off"
                  spellCheck={false}
                  className="font-mono text-[15px]"
                />
              </Prefixed>
            </Field>
          </div>
          <Field
            label="Headline"
            hint={`${v.headline.length}/80`}
            error={errors.headline}
          >
            <Input
              name="headline"
              value={v.headline}
              onChange={(e) => set("headline", e.target.value)}
              maxLength={80}
              placeholder="DSA & system design for placements"
            />
          </Field>
          <Field label="About" hint={`${v.bio.length}/280`} error={errors.bio}>
            <Textarea
              name="bio"
              value={v.bio}
              onChange={(e) => set("bio", e.target.value)}
              maxLength={280}
              placeholder="What you build or teach, who it's for, and why people trust you."
            />
          </Field>
          <Field label="City" error={errors.location}>
            <Input
              name="location"
              value={v.location}
              onChange={(e) => set("location", e.target.value)}
              maxLength={60}
              placeholder="Bengaluru"
            />
          </Field>
        </section>

        <section className="space-y-7">
          <SectionTitle n="02" title="Contact">
            Used for payouts and account recovery. Hidden from your card unless
            you choose to show it.
          </SectionTitle>
          <Field label="Mobile number" error={errors.phone}>
            <Prefixed prefix="+91">
              <Input
                name="phone"
                inputMode="numeric"
                value={v.phone}
                onChange={(e) =>
                  set(
                    "phone",
                    e.target.value.replace(/[^\d ]/g, "").slice(0, 11),
                  )
                }
                required
                placeholder="98765 43210"
                autoComplete="tel-national"
                className="pl-1 font-mono text-[15px]"
              />
            </Prefixed>
          </Field>
          <label className="flex cursor-pointer items-center justify-between gap-6">
            <span className="text-[15px]">
              Show a call button on my public card
            </span>
            <input
              type="checkbox"
              name="showPhone"
              checked={v.showPhone}
              onChange={(e) => set("showPhone", e.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-7 w-12 shrink-0 rounded-full bg-ink/15 transition-colors duration-300 peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-ember after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-paper after:shadow after:transition-transform after:duration-500 after:ease-expo peer-checked:after:translate-x-5" />
          </label>
        </section>

        <section className="space-y-7">
          <SectionTitle n="03" title="Find me on">
            Optional. Whatever you add shows as buttons on your card.
          </SectionTitle>
          <div className="grid gap-7 sm:grid-cols-2">
            {SOCIALS.map((s) => (
              <Field
                key={s.key}
                label={s.label}
                error={errors[`links.${s.key}`]}
              >
                <Input
                  name={s.key}
                  value={v.links[s.key] ?? ""}
                  onChange={(e) =>
                    set("links", { ...v.links, [s.key]: e.target.value })
                  }
                  placeholder={s.placeholder}
                  autoCapitalize="off"
                  spellCheck={false}
                  className="text-[15px]"
                />
              </Field>
            ))}
          </div>
        </section>

        <section className="space-y-7">
          <SectionTitle n="04" title="Card colour" />
          <div
            className="flex flex-wrap gap-3"
            role="radiogroup"
            aria-label="Card colour"
          >
            {TONE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={v.tone === id}
                onClick={() => set("tone", id)}
                className={cn(
                  "group flex items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 text-[13px] transition-all duration-300",
                  v.tone === id
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/15 hover:border-ink/40",
                )}
              >
                <span
                  className="h-6 w-6 rounded-full ring-1 ring-black/10"
                  style={{ background: TONES[id].bg }}
                />
                {TONES[id].label}
              </button>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-ink/10 pt-8">
          <button className={btn("primary", "lg")} disabled={pending}>
            {pending ? "Saving…" : submitLabel} <Arrow />
          </button>
          {state.message && (
            <span className="text-[14px] text-ember-deep">{state.message}</span>
          )}
          {Object.keys(errors).length > 0 && (
            <span className="text-[14px] text-ember-deep">
              Fix the highlighted fields.
            </span>
          )}
        </div>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="label mb-4 text-mute">Live preview</div>
        <motion.div layout className="mx-auto max-w-[360px]">
          <CreatorCard
            data={{
              handle: v.handle || "yourhandle",
              name: v.name || "Your name",
              headline: v.headline,
              location: v.location,
              phone: v.showPhone && v.phone ? v.phone : null,
              image: v.image,
              tone: v.tone,
              links: Object.fromEntries(
                Object.entries(v.links).filter(([, val]) => val),
              ),
              since: v.since,
              drops: v.drops,
            }}
          />
        </motion.div>
        <p className="mt-5 text-center font-mono text-[12px] text-mute">
          unlockzo.in/{v.handle || "yourhandle"}
        </p>
      </aside>
    </div>
  );
}
