import "server-only";
import { env, features } from "@/lib/env";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export const accessUrl = (token: string) =>
  `${env.SITE_URL.replace(/\/$/, "")}/a/${token}`;

async function send(
  to: string,
  subject: string,
  html: string,
  replyTo?: string,
) {
  if (!features.email) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    if (!res.ok)
      console.error("[email] send failed", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("[email] send failed", error);
    return false;
  }
}

const shell = (
  body: string,
) => `<!doctype html><html><body style="margin:0;background:#f2eee5;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#161512">
<div style="max-width:520px;margin:0 auto;padding:40px 24px">
<div style="font-size:20px;font-weight:600;letter-spacing:-.5px">unlock<i style="font-family:Georgia,serif;font-weight:400">zo</i></div>
${body}
<p style="margin-top:40px;font-size:12px;color:#6f695c">Anyone with these links can open what you bought, so keep them to yourself.</p>
</div></body></html>`;

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#161512;color:#f2eee5;text-decoration:none;padding:14px 22px;border-radius:999px;font-size:15px">${esc(label)}</a>`;

export function sendAccessEmail(input: {
  to: string;
  title: string;
  creator: string;
  token: string;
}) {
  return send(
    input.to,
    `Unlocked: ${input.title}`,
    shell(`<h1 style="font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.1;margin:32px 0 12px">You're in.</h1>
<p style="font-size:16px;line-height:1.6;color:#3a372f">Here's your private link to <b>${esc(input.title)}</b> by ${esc(input.creator)}. It works on any device — no account needed.</p>
<p style="margin:28px 0">${button(accessUrl(input.token), "Open your drop")}</p>`),
  );
}

export function sendRecoveryEmail(input: {
  to: string;
  items: { title: string; creator: string; token: string }[];
}) {
  const list = input.items
    .map(
      (i) =>
        `<li style="margin:0 0 14px"><a href="${esc(accessUrl(i.token))}" style="color:#161512;font-size:16px">${esc(i.title)}</a><br><span style="font-size:13px;color:#6f695c">by ${esc(i.creator)}</span></li>`,
    )
    .join("");
  return send(
    input.to,
    "Your Unlockzo purchases",
    shell(`<h1 style="font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.1;margin:32px 0 12px">Everything you've unlocked.</h1>
<ul style="padding-left:18px;margin:24px 0">${list}</ul>`),
  );
}

const site = () => env.SITE_URL.replace(/\/$/, "");

export function sendUsageEmail(input: {
  to: string;
  name: string;
  plan: string;
  label: string;
  pct: 80 | 100;
}) {
  const full = input.pct === 100;
  return send(
    input.to,
    full
      ? `You've reached your ${input.label} limit`
      : `You've used 80% of your ${input.label}`,
    shell(`<h1 style="font-family:Georgia,serif;font-weight:400;font-size:32px;line-height:1.1;margin:32px 0 12px">${full ? "You've hit your limit." : "Heads up — 80% used."}</h1>
<p style="font-size:16px;line-height:1.6;color:#3a372f">Hi ${esc(input.name)}, you've used ${input.pct}% of your ${esc(input.label)} on the ${esc(input.plan)} plan.${
      full
        ? " New unlocks are paused until you upgrade or your period resets. Buyers who already unlocked keep their access."
        : ""
    }</p>
<p style="margin:28px 0">${button(`${site()}/dashboard/plan`, "See usage & upgrade")}</p>`),
  );
}

export async function sendLeadEmails(input: {
  salesTo: string | undefined;
  lead: {
    name: string;
    email: string;
    phone: string;
    company: string;
    volume: string;
    needs: string[];
    message: string;
  };
}) {
  const l = input.lead;
  const rows = [
    ["Name", l.name],
    ["Email", l.email],
    ["Phone", l.phone || "—"],
    ["Company / channel", l.company || "—"],
    ["Expected volume", l.volume || "—"],
    ["Needs", l.needs.join(", ") || "—"],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6f695c">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`,
    )
    .join("");
  if (input.salesTo) {
    await send(
      input.salesTo,
      `Custom plan request — ${l.name}${l.company ? ` (${l.company})` : ""}`,
      shell(`<h1 style="font-family:Georgia,serif;font-weight:400;font-size:30px;margin:32px 0 12px">New Custom plan request</h1>
<table style="font-size:15px;border-collapse:collapse">${rows}</table>
<p style="font-size:15px;line-height:1.6;white-space:pre-line;margin-top:20px">${esc(l.message || "(no message)")}</p>
<p style="font-size:13px;color:#6f695c">Reply to this email to answer ${esc(l.name)} directly.</p>`),
      l.email,
    );
  }
  await send(
    l.email,
    "We got your request — Unlockzo",
    shell(`<h1 style="font-family:Georgia,serif;font-weight:400;font-size:32px;margin:32px 0 12px">Thanks, ${esc(l.name.split(" ")[0] ?? l.name)}.</h1>
<p style="font-size:16px;line-height:1.6;color:#3a372f">We've received your Custom plan request and will get back to you within 24 hours.</p>`),
    input.salesTo,
  );
}
