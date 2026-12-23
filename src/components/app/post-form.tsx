"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState, useRef, useState } from "react";
import { createPost, updatePost, type PostFormState } from "@/actions/posts";
import { Ticket } from "@/components/ticket";
import { Arrow, btn, cn } from "@/components/ui/button";
import {
  Field,
  Input,
  Prefixed,
  SectionTitle,
  Textarea,
} from "@/components/ui/field";
import { Icon } from "@/components/ui/icons";
import {
  ALLOWED_UPLOADS,
  CATEGORIES,
  TONES,
  TONE_IDS,
  UPLOAD_ACCEPT,
} from "@/lib/constants";
import { fileExt, fileSize, hostLabel, priceLabel, serial } from "@/lib/format";
import Link from "next/link";

export type PostDefaults = {
  title: string;
  description: string;
  category: string;
  price: string;
  tone: string;
  deliveryKind: "link" | "file";
  url: string;
  file: { key: string; name: string; size: number } | null;
};

type Upload =
  | { state: "idle" }
  | { state: "uploading"; name: string; progress: number }
  | { state: "error"; message: string };

const QUICK_PRICES = ["0", "29", "49", "99", "199", "499"];

export function PostForm({
  postId,
  defaults,
  handle,
  nextSerial,
  uploadsEnabled,
  maxFileBytes,
  planName,
}: {
  postId?: string;
  defaults: PostDefaults;
  handle: string;
  nextSerial: number;
  uploadsEnabled: boolean;
  /** 0 on plans without uploads. */
  maxFileBytes: number;
  planName: string;
}) {
  const action = postId ? updatePost.bind(null, postId) : createPost;
  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    action,
    {},
  );
  const [v, setV] = useState(defaults);
  const [upload, setUpload] = useState<Upload>({ state: "idle" });
  const fileInput = useRef<HTMLInputElement>(null);
  const errors = state.errors ?? {};

  const set = <K extends keyof PostDefaults>(key: K, value: PostDefaults[K]) =>
    setV((prev) => ({ ...prev, [key]: value }));

  const startUpload = async (file: File) => {
    const ext = fileExt(file.name);
    if (!ALLOWED_UPLOADS[ext]) {
      setUpload({ state: "error", message: "That file type isn't supported." });
      return;
    }
    if (file.size > maxFileBytes) {
      setUpload({
        state: "error",
        message: `That's ${fileSize(file.size)} — ${planName} allows up to ${fileSize(maxFileBytes)}. Share a link or upgrade.`,
      });
      return;
    }

    setUpload({ state: "uploading", name: file.name, progress: 0 });
    const res = await fetch("/api/uploads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: file.name,
        size: file.size,
        type: file.type,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      key?: string;
      contentType?: string;
      error?: string;
    };
    if (!res.ok || !data.url || !data.key) {
      setUpload({
        state: "error",
        message: data.error ?? "Upload couldn't start.",
      });
      return;
    }

    const ok = await new Promise<boolean>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", data.url!);
      xhr.setRequestHeader("Content-Type", data.contentType!);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable)
          setUpload({
            state: "uploading",
            name: file.name,
            progress: e.loaded / e.total,
          });
      };
      xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
      xhr.onerror = () => resolve(false);
      xhr.send(file);
    });

    if (!ok) {
      setUpload({
        state: "error",
        message: "Upload failed. Check your connection and try again.",
      });
      return;
    }
    set("file", { key: data.key, name: file.name, size: file.size });
    setUpload({ state: "idle" });
  };

  const pricePaise = Math.max(0, Math.round(Number(v.price || 0))) * 100;
  const previewFormat =
    v.deliveryKind === "link"
      ? v.url
        ? hostLabel(v.url.startsWith("http") ? v.url : `https://${v.url}`)
        : "Link"
      : v.file
        ? `${fileExt(v.file.name).toUpperCase()} · ${fileSize(v.file.size)}`
        : "File";
  const uploading = upload.state === "uploading";

  return (
    <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
      <form action={formAction} className="space-y-12">
        <input type="hidden" name="tone" value={v.tone} />
        <input type="hidden" name="category" value={v.category} />
        <input type="hidden" name="deliveryKind" value={v.deliveryKind} />
        {v.deliveryKind === "file" && v.file && (
          <>
            <input type="hidden" name="fileKey" value={v.file.key} />
            <input type="hidden" name="fileName" value={v.file.name} />
            <input type="hidden" name="fileSize" value={v.file.size} />
          </>
        )}

        <section className="space-y-7">
          <SectionTitle n="01" title="What is it?" />
          <Field
            label="Title"
            hint={`${v.title.length}/90`}
            error={errors.title}
          >
            <Input
              name="title"
              value={v.title}
              onChange={(e) => set("title", e.target.value)}
              required
              maxLength={90}
              placeholder="180 DSA problems, sorted by pattern"
              className="font-serif text-[26px]"
            />
          </Field>
          <Field
            label="Description"
            hint={`${v.description.length}/1500`}
            error={errors.description}
          >
            <Textarea
              name="description"
              value={v.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={1500}
              rows={5}
              placeholder={
                "What's inside, who it's for, how many pages.\nBuyers read this before they pay."
              }
            />
          </Field>
          <div>
            <div className="label text-mute">Category</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.id}
                  active={v.category === c.id}
                  onClick={() => set("category", c.id)}
                >
                  {c.label}
                </Chip>
              ))}
            </div>
            {errors.category && (
              <p className="mt-2 text-[13px] text-ember-deep">
                {errors.category}
              </p>
            )}
          </div>
        </section>

        <section className="space-y-7">
          <SectionTitle n="02" title="Price">
            Set 0 to give it away free — buyers leave their email, so you see
            who grabbed it.
          </SectionTitle>
          <div className="grid items-end gap-6 sm:grid-cols-[200px_1fr]">
            <Field label="Price in rupees" error={errors.price}>
              <Prefixed prefix="₹">
                <Input
                  name="price"
                  inputMode="numeric"
                  value={v.price}
                  onChange={(e) =>
                    set("price", e.target.value.replace(/\D/g, "").slice(0, 5))
                  }
                  required
                  className="pl-1 font-serif text-[30px]"
                />
              </Prefixed>
            </Field>
            <div className="flex flex-wrap gap-2 pb-2">
              {QUICK_PRICES.map((p) => (
                <Chip
                  key={p}
                  active={v.price === p}
                  onClick={() => set("price", p)}
                >
                  {p === "0" ? "Free" : `₹${p}`}
                </Chip>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-7">
          <SectionTitle n="03" title="The thing itself">
            Buyers only ever see this after they&apos;ve paid.
          </SectionTitle>

          <div className="relative inline-flex rounded-full bg-ink/[0.06] p-1">
            {(["link", "file"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => set("deliveryKind", kind)}
                className={cn(
                  "relative z-10 flex items-center gap-2 rounded-full px-5 py-2 text-[14px] transition-colors duration-300",
                  v.deliveryKind === kind
                    ? "text-paper"
                    : "text-ink/60 hover:text-ink",
                )}
              >
                {v.deliveryKind === kind && (
                  <motion.span
                    layoutId="delivery-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                {kind === "link" ? (
                  <Icon.link className="h-4 w-4" />
                ) : (
                  <Icon.upload className="h-4 w-4" />
                )}
                {kind === "link"
                  ? "Paste a link"
                  : maxFileBytes
                    ? `Upload ≤ ${fileSize(maxFileBytes)}`
                    : "Upload"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {v.deliveryKind === "link" ? (
              <motion.div
                key="link"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <Field
                  label="Link"
                  error={errors.url}
                  hint="GitHub · Notion · Drive · anything"
                >
                  <Input
                    name="url"
                    value={v.url}
                    onChange={(e) => set("url", e.target.value.trim())}
                    placeholder="https://notion.so/… or github.com/… or drive.google.com/…"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="font-mono text-[14px]"
                  />
                </Field>
                <p className="mt-3 text-[13px] leading-relaxed text-mute">
                  Make sure the link opens for &ldquo;anyone with the
                  link&rdquo;. Anyone who pays can forward it, so for anything
                  precious, upload the file instead.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="file"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {!uploadsEnabled ? (
                  <p className="rounded-2xl border border-dashed border-ink/25 p-6 text-[14px] text-ink/70">
                    Uploads switch on once Cloudflare R2 is connected. Until
                    then, paste a link.
                  </p>
                ) : maxFileBytes === 0 ? (
                  <p className="rounded-2xl border border-dashed border-ink/25 p-6 text-[14px] text-ink/70">
                    File uploads start on the Basic plan.{" "}
                    <Link
                      href="/dashboard/plan"
                      className="text-ink underline underline-offset-4"
                    >
                      See plans
                    </Link>{" "}
                    — or paste a link for now.
                  </p>
                ) : (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const f = e.dataTransfer.files[0];
                      if (f && !uploading) startUpload(f);
                    }}
                    className="rounded-[20px] border border-dashed border-ink/25 p-6 transition-colors hover:border-ink/60"
                  >
                    <input
                      ref={fileInput}
                      type="file"
                      accept={UPLOAD_ACCEPT}
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) startUpload(f);
                        e.target.value = "";
                      }}
                    />
                    {uploading ? (
                      <div>
                        <div className="flex items-center justify-between text-[14px]">
                          <span className="truncate">{upload.name}</span>
                          <span className="font-mono text-mute">
                            {Math.round(upload.progress * 100)}%
                          </span>
                        </div>
                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
                          <motion.div
                            className="h-full bg-ember"
                            animate={{ width: `${upload.progress * 100}%` }}
                          />
                        </div>
                      </div>
                    ) : v.file ? (
                      <div className="flex items-center gap-4">
                        <span className="grid h-12 w-12 place-items-center rounded-xl bg-moss text-paper">
                          <Icon.file className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[15px] font-medium">
                            {v.file.name}
                          </div>
                          <div className="text-[13px] text-mute">
                            {fileSize(v.file.size)} · stored privately
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInput.current?.click()}
                          className={btn("outline", "sm")}
                        >
                          Replace
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        className="flex w-full flex-col items-center gap-3 py-6 text-center"
                      >
                        <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-paper">
                          <Icon.upload className="h-5 w-5" />
                        </span>
                        <span className="text-[15px] font-medium">
                          Drop a file, or click to choose
                        </span>
                        <span className="text-[13px] text-mute">
                          PDF, DOCX, PPTX, XLSX, ZIP, EPUB, images · up to{" "}
                          {fileSize(maxFileBytes)} on {planName}
                        </span>
                      </button>
                    )}
                    {upload.state === "error" && (
                      <p className="mt-3 text-[13px] text-ember-deep">
                        {upload.message}
                      </p>
                    )}
                  </div>
                )}
                {errors.file && (
                  <p className="mt-2 text-[13px] text-ember-deep">
                    {errors.file}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="space-y-7">
          <SectionTitle n="04" title="Ticket colour" />
          <div className="flex flex-wrap gap-3">
            {TONE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-label={TONES[id].label}
                aria-pressed={v.tone === id}
                onClick={() => set("tone", id)}
                className={cn(
                  "h-11 w-11 rounded-full ring-1 ring-black/10 transition-transform duration-500 ease-expo hover:scale-110",
                  v.tone === id &&
                    "ring-2 ring-ink ring-offset-4 ring-offset-paper",
                )}
                style={{ background: TONES[id].bg }}
              />
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-ink/10 pt-8">
          <button
            className={btn("primary", "lg")}
            disabled={pending || uploading}
          >
            {pending ? "Saving…" : postId ? "Save changes" : "Publish drop"}{" "}
            <Arrow />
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
        <div className="label mb-4 text-mute">How buyers see it</div>
        <motion.div
          key={v.tone}
          initial={{ rotate: -2, scale: 0.98 }}
          animate={{ rotate: -1, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <Ticket
            size="lg"
            title={v.title || "Your title shows up here"}
            category={v.category}
            price={priceLabel(pricePaise)}
            tone={v.tone}
            handle={handle}
            serial={serial(nextSerial)}
            format={previewFormat}
          />
        </motion.div>
        <p className="mt-6 text-[13px] leading-relaxed text-mute">
          {Number(v.price) > 0
            ? "Buyers pay with UPI, card or netbanking — no account — and it unlocks instantly."
            : "Free drops unlock instantly — buyers just leave their email."}
        </p>
      </aside>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-4 py-2 text-[13px] transition-all duration-300",
        active
          ? "border-ink bg-ink text-paper"
          : "border-ink/15 text-ink/75 hover:border-ink/50",
      )}
    >
      {children}
    </button>
  );
}
