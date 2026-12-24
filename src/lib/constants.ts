export const SHARE_HOST = "unlockzo.in";

export const PAGE_SIZE = { dashboard: 10, creator: 12, library: 12 } as const;

export const MIN_PRICE_RUPEES = 10;
export const MAX_PRICE_RUPEES = 49_999;

export const CATEGORIES = [
  { id: "prompts", label: "AI prompts" },
  { id: "dsa", label: "DSA & interview prep" },
  { id: "code", label: "Code & starter kits" },
  { id: "notes", label: "Notes & cheat sheets" },
  { id: "sheet", label: "Sheets & trackers" },
  { id: "template", label: "Templates" },
  { id: "ebook", label: "eBook / Guide" },
  { id: "course", label: "Course material" },
  { id: "presets", label: "Design assets" },
  { id: "other", label: "Something else" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const categoryLabel = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? "Other";

/** Card + ticket colourways. `bg` is the surface, `fg` the ink printed on it. */
export const TONES = {
  ember: { label: "Ember", bg: "#E4472B", fg: "#1B0E09", soft: "#F6C7B8" },
  moss: { label: "Moss", bg: "#2E4A3B", fg: "#EFEADF", soft: "#B9C9BD" },
  ink: { label: "Ink", bg: "#171613", fg: "#EFEADF", soft: "#4A4740" },
  butter: { label: "Butter", bg: "#EFC75E", fg: "#1D1606", soft: "#F7E3AE" },
  sky: { label: "Sky", bg: "#A9C1DE", fg: "#0E1725", soft: "#D9E5F2" },
  paper: { label: "Paper", bg: "#E6DFD0", fg: "#171613", soft: "#F3EFE6" },
} as const;

export type ToneId = keyof typeof TONES;
export const TONE_IDS = Object.keys(TONES) as ToneId[];

export const toneOf = (id: string | undefined | null) =>
  TONES[(id ?? "ink") as ToneId] ?? TONES.ink;

/** Top-level paths that can never be used as a creator handle. */
export const RESERVED_HANDLES = new Set([
  "about",
  "account",
  "admin",
  "alternatives",
  "api",
  "app",
  "auth",
  "blog",
  "compare",
  "contact",
  "creators",
  "dashboard",
  "docs",
  "explore",
  "faq",
  "feed",
  "guides",
  "help",
  "home",
  "legal",
  "library",
  "login",
  "llms",
  "logout",
  "manifest",
  "new",
  "onboarding",
  "p",
  "payments",
  "pricing",
  "privacy",
  "refunds",
  "robots",
  "rss",
  "settings",
  "signin",
  "signup",
  "sitemap",
  "static",
  "store",
  "support",
  "terms",
  "u",
  "unlockzo",
  "user",
  "vs",
  "www",
]);

export const ALLOWED_UPLOADS: Record<string, string[]> = {
  pdf: ["application/pdf"],
  doc: ["application/msword"],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ppt: ["application/vnd.ms-powerpoint"],
  pptx: [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  xls: ["application/vnd.ms-excel"],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  csv: ["text/csv"],
  txt: ["text/plain"],
  epub: ["application/epub+zip"],
  zip: ["application/zip", "application/x-zip-compressed"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  webp: ["image/webp"],
};

export const UPLOAD_ACCEPT = Object.keys(ALLOWED_UPLOADS)
  .map((ext) => `.${ext}`)
  .join(",");
