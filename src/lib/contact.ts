export const SUPPORT_EMAIL = "support@unlockzo.in";

/** Prefilled compose links, so messages go from the visitor's own mailbox — no server email. */
export function composeLinks(subject: string, body: string) {
  const gmail = new URL("https://mail.google.com/mail/");
  gmail.search = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: SUPPORT_EMAIL,
    su: subject,
    body,
  }).toString();
  // mailto needs %20 for spaces; URLSearchParams would encode them as "+".
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { gmail: gmail.toString(), mailto };
}

/** "Label: value" lines, skipping empty values. */
export function detailLines(fields: [string, string | undefined][]) {
  return fields
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v!.trim()}`)
    .join("\n");
}
