export const rupees = (paise: number) => {
  const value = paise / 100;
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const priceLabel = (paise: number) =>
  paise === 0 ? "Free" : rupees(paise);

export const fileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const serial = (n: number) => `№ ${String(n).padStart(3, "0")}`;

export const shortDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const fileExt = (name: string) =>
  name.split(".").pop()?.toLowerCase() ?? "";

/** Friendly name of where an external link is hosted, without exposing the link itself. */
export const hostLabel = (url: string) => {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("drive.google") || host.includes("docs.google"))
      return "Google Drive";
    if (host.includes("mega.")) return "MEGA";
    if (host.includes("dropbox")) return "Dropbox";
    if (host.includes("notion")) return "Notion";
    if (
      host.includes("onedrive") ||
      host.includes("1drv") ||
      host.includes("sharepoint")
    )
      return "OneDrive";
    if (host.includes("github")) return "GitHub";
    if (host.includes("figma")) return "Figma";
    if (host.includes("canva")) return "Canva";
    return host;
  } catch {
    return "External link";
  }
};

export type DropFormat =
  | { kind: "link"; host: string }
  | { kind: "file"; name: string; size: number; ext: string };

export const formatLabel = (f: DropFormat) =>
  f.kind === "link" ? f.host : `${f.ext.toUpperCase()} · ${fileSize(f.size)}`;
