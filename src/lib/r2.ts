import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, features } from "@/lib/env";

let client: S3Client | null = null;

function r2() {
  if (!features.uploads) throw new Error("File uploads are not configured");
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID!,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    },
  });
  return client;
}

/** Short-lived URL the browser uses to PUT the file straight into the private bucket. */
export function presignUpload(key: string, contentType: string, size: number) {
  return getSignedUrl(
    r2(),
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    }),
    { expiresIn: 300 },
  );
}

/** Five-minute download link, only ever handed to a buyer who has paid. */
export function presignDownload(key: string, fileName: string) {
  const safeName = fileName.replace(/[^\w.\- ]+/g, "_");
  return getSignedUrl(
    r2(),
    new GetObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    }),
    { expiresIn: 300 },
  );
}

export async function headObject(key: string) {
  try {
    const res = await r2().send(
      new HeadObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key }),
    );
    return { size: res.ContentLength ?? 0, type: res.ContentType ?? "" };
  } catch {
    return null;
  }
}

export async function deleteObject(key: string) {
  await r2().send(
    new DeleteObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key }),
  );
}
