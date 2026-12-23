import { after, NextResponse } from "next/server";
import { z } from "zod";
import { sendLeadEmails } from "@/lib/email";
import { env } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const NEEDS = [
  "More downloads",
  "Larger files",
  "More storage",
  "Team seats",
  "White-label",
  "API access",
  "Other",
] as const;

const body = z.object({
  name: z.string().trim().min(2, "Your name").max(80),
  email: z.email("A valid email").max(200),
  phone: z.string().trim().max(20).default(""),
  company: z.string().trim().max(120).default(""),
  volume: z.string().trim().max(60).default(""),
  needs: z.array(z.enum(NEEDS)).max(NEEDS.length).default([]),
  message: z.string().trim().max(2000).default(""),
  website: z.string().max(0).optional(), // honeypot
});

/** Custom-plan request: stored, emailed to SALES_EMAIL (reply-to = the requester) and acknowledged. */
export async function POST(request: Request) {
  if (!(await rateLimit(`lead:${clientIp(request)}`, 5, 3600))) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429 },
    );
  }
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues)
      errors[String(i.path[0] ?? "form")] ??= i.message;
    return NextResponse.json({ errors }, { status: 400 });
  }
  const { website: _hp, ...lead } = parsed.data;
  void _hp;
  const doc = {
    ...lead,
    email: lead.email.toLowerCase(),
    createdAt: new Date(),
  };
  const { leads } = await collections();
  await leads.insertOne(doc);
  after(() => sendLeadEmails({ salesTo: env.SALES_EMAIL, lead: doc }));
  return NextResponse.json({ ok: true });
}
