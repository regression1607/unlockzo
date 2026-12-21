import { z } from "zod";
import {
  CATEGORIES,
  MAX_PRICE_RUPEES,
  MAX_UPLOAD_BYTES,
  MIN_PRICE_RUPEES,
  RESERVED_HANDLES,
  TONE_IDS,
} from "@/lib/constants";

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

const withScheme = (value: string) =>
  value && !/^https?:\/\//i.test(value) ? `https://${value}` : value;

const optionalUrl = z
  .string()
  .trim()
  .max(200, "Keep links under 200 characters")
  .transform(withScheme)
  .refine((v) => v === "" || isHttpUrl(v), "That doesn't look like a link")
  .optional()
  .transform((v) => v || undefined);

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "At least 3 characters")
  .max(24, "24 characters max")
  .regex(
    /^[a-z0-9](?:[a-z0-9._]*[a-z0-9])?$/,
    "Letters, numbers, dots and underscores only",
  )
  .refine((h) => !RESERVED_HANDLES.has(h), "That handle is reserved");

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name").max(60),
  handle: handleSchema,
  headline: z.string().trim().max(80, "80 characters max").default(""),
  bio: z.string().trim().max(280, "280 characters max").default(""),
  location: z.string().trim().max(60).default(""),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))
    .refine(
      (v) => /^[6-9]\d{9}$/.test(v),
      "Enter a 10-digit Indian mobile number",
    )
    .transform((v) => `+91${v}`),
  showPhone: z.boolean().default(false),
  tone: z.enum(TONE_IDS as [string, ...string[]]),
  links: z.object({
    youtube: optionalUrl,
    instagram: optionalUrl,
    x: optionalUrl,
    telegram: optionalUrl,
    website: optionalUrl,
  }),
});

export type ProfileInput = z.infer<typeof profileSchema>;

const categoryIds = CATEGORIES.map((c) => c.id) as [string, ...string[]];

export const postSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(4, "Give it a proper title")
      .max(90, "90 characters max"),
    description: z.string().trim().max(1500, "1500 characters max").default(""),
    category: z.enum(categoryIds),
    price: z.coerce
      .number({ error: "Enter a price" })
      .int("Whole rupees only")
      .refine(
        (p) => p === 0 || (p >= MIN_PRICE_RUPEES && p <= MAX_PRICE_RUPEES),
        `0 for free, or between ₹${MIN_PRICE_RUPEES} and ₹${MAX_PRICE_RUPEES.toLocaleString("en-IN")}`,
      ),
    tone: z.enum(TONE_IDS as [string, ...string[]]),
    deliveryKind: z.enum(["link", "file"]),
    url: z.string().trim().max(2048).optional(),
    fileKey: z.string().max(400).optional(),
    fileName: z.string().max(200).optional(),
    fileSize: z.coerce
      .number()
      .int()
      .positive()
      .max(MAX_UPLOAD_BYTES)
      .optional(),
    fileMime: z.string().max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryKind === "link") {
      const url = withScheme(data.url ?? "");
      if (!url || !isHttpUrl(url) || !url.startsWith("https://")) {
        ctx.addIssue({
          code: "custom",
          path: ["url"],
          message: "Paste a full https:// link",
        });
      }
    } else if (!data.fileKey || !data.fileName || !data.fileSize) {
      ctx.addIssue({
        code: "custom",
        path: ["file"],
        message: "Choose a file to upload",
      });
    }
  });

export type PostInput = z.infer<typeof postSchema>;

export const normaliseUrl = withScheme;

export type FieldErrors = Record<string, string>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}
