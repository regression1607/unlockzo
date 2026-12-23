import "server-only";

const read = (key: string) => {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
};

const NODE_ENV = process.env.NODE_ENV ?? "development";
const SITE_URL = read("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000";

export const env = {
  NODE_ENV,
  isProd: NODE_ENV === "production",
  SITE_URL,
  MONGODB_URI:
    read("MONGODB_URI") ?? "mongodb://127.0.0.1:27017/unlockzo?replicaSet=rs0",
  BETTER_AUTH_SECRET: read("BETTER_AUTH_SECRET"),
  BETTER_AUTH_URL: read("BETTER_AUTH_URL") ?? SITE_URL,
  GOOGLE_CLIENT_ID: read("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: read("GOOGLE_CLIENT_SECRET"),
  RAZORPAY_KEY_ID: read("RAZORPAY_KEY_ID"),
  RAZORPAY_KEY_SECRET: read("RAZORPAY_KEY_SECRET"),
  RAZORPAY_WEBHOOK_SECRET: read("RAZORPAY_WEBHOOK_SECRET"),
  R2_ACCOUNT_ID: read("R2_ACCOUNT_ID"),
  R2_ACCESS_KEY_ID: read("R2_ACCESS_KEY_ID"),
  R2_SECRET_ACCESS_KEY: read("R2_SECRET_ACCESS_KEY"),
  R2_BUCKET_NAME: read("R2_BUCKET_NAME"),
  RESEND_API_KEY: read("RESEND_API_KEY"),
  EMAIL_FROM: read("EMAIL_FROM") ?? "Unlockzo <onboarding@resend.dev>",
  /** Encrypts creators' payment-gateway secrets at rest. Any long random string. */
  ENCRYPTION_KEY: read("ENCRYPTION_KEY"),
  /** Where Custom-plan requests are emailed. */
  SALES_EMAIL: read("SALES_EMAIL"),
  // Email + password sign-in for local testing only. Never enabled in production.
  DEV_LOGIN: read("DEV_LOGIN") === "true" && NODE_ENV !== "production",
};

export const features = {
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  devLogin: env.DEV_LOGIN,
  /** Unlockzo's own Razorpay account — used only to bill creators' subscriptions. */
  billing: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
  /** Creators can connect their own gateway. */
  connect: Boolean(env.ENCRYPTION_KEY),
  email: Boolean(read("RESEND_API_KEY")),
  uploads: Boolean(
    env.R2_ACCOUNT_ID &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    env.R2_BUCKET_NAME,
  ),
};
