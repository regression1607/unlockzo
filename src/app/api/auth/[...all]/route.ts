import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureConnected } from "@/lib/mongo";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  await ensureConnected();
  return handler.GET(request);
}

export async function POST(request: Request) {
  await ensureConnected();
  return handler.POST(request);
}
