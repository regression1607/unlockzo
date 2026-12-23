import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { entitlement, usageFor } from "@/lib/billing";
import { ALLOWED_UPLOADS } from "@/lib/constants";
import { bytes } from "@/lib/plans";
import { features } from "@/lib/env";
import { fileExt } from "@/lib/format";
import { presignUpload } from "@/lib/r2";
import { getProfile, getSession } from "@/lib/session";

const body = z.object({
  name: z.string().trim().min(1).max(200),
  size: z.number().int().positive(),
  type: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!(await getProfile(session.user.id))) {
    return NextResponse.json(
      { error: "Finish your profile first" },
      { status: 403 },
    );
  }
  if (!features.uploads) {
    return NextResponse.json(
      { error: "Uploads aren't set up yet — share a link instead" },
      { status: 503 },
    );
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const { name, size } = parsed.data;
  const profile = (await getProfile(session.user.id))!;
  const ent = entitlement(profile);
  if (ent.plan.maxFileBytes === 0) {
    return NextResponse.json(
      {
        error:
          "Uploads start on the Basic plan — share a link instead, or upgrade.",
      },
      { status: 402 },
    );
  }
  if (size > ent.plan.maxFileBytes) {
    return NextResponse.json(
      {
        error: `Files can be up to ${bytes(ent.plan.maxFileBytes)} on ${ent.plan.name}. Upgrade for larger files.`,
      },
      { status: 413 },
    );
  }
  const usage = await usageFor(session.user.id, ent);
  if (usage.storageBytes + size > ent.plan.storageBytes) {
    return NextResponse.json(
      {
        error: `This would go over your ${bytes(ent.plan.storageBytes)} storage. Delete old files or upgrade.`,
      },
      { status: 413 },
    );
  }
  const ext = fileExt(name);
  const allowed = ALLOWED_UPLOADS[ext];
  if (!allowed) {
    return NextResponse.json(
      { error: "That file type isn't supported" },
      { status: 415 },
    );
  }

  // The content type is pinned by us, not trusted from the browser.
  const contentType = allowed[0];
  const safeName = name.replace(/[^\w.\-]+/g, "_").slice(-120);
  const key = `uploads/${session.user.id}/${randomUUID()}/${safeName}`;
  const url = await presignUpload(key, contentType, size);

  return NextResponse.json({ url, key, contentType });
}
