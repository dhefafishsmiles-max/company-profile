import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "youngyummi-media";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
export type UploadFolder = "products" | "avatars" | "brands";

export const MAX_IMAGE_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB (matches bucket limit)

const MIME_TO_EXT: Record<AllowedImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

let cachedServiceClient: SupabaseClient | null = null;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_KEY);
}

/**
 * Server-only Supabase client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Used exclusively to issue short-lived Signed Upload URLs and delete replaced objects.
 */
export function getSupabaseServiceClient(): SupabaseClient | null {
  if (!isSupabaseStorageConfigured()) return null;
  if (!cachedServiceClient) {
    cachedServiceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedServiceClient;
}

/**
 * Resolves a stored media URL:
 * - Absolute HTTP(S) URLs (including Supabase Storage public URLs) pass through unchanged.
 * - Local `/images/...` paths stay relative to `public/`.
 * - Bare Supabase object paths (e.g. `products/173...-dimsum.webp`) resolve against the public bucket.
 */
export function resolveMediaUrl(urlOrPath: string): string {
  if (!urlOrPath) return "/images/products/dimsum-kukus.webp";
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  if (urlOrPath.startsWith("/")) {
    // Safety mapping if a legacy local product .png path is still cached in DB
    if (/^\/images\/(products|illustrations|certificates)\/.+\.png$/i.test(urlOrPath)) {
      return urlOrPath.replace(/\.png$/i, ".webp");
    }
    if (urlOrPath === "/images/logo-youngyummi.png") {
      return "/images/logo-youngyummi.webp";
    }
    return urlOrPath;
  }
  if (SUPABASE_URL) {
    const base = SUPABASE_URL.replace(/\/+$/, "");
    const cleanPath = urlOrPath.replace(/^\/+/, "");
    return `${base}/storage/v1/object/public/${STORAGE_BUCKET}/${cleanPath}`;
  }
  return `/${urlOrPath}`;
}

/**
 * Validates that a persisted media URL originates only from local `/images/`
 * assets or this project's public Supabase Storage bucket.
 */
export function isSafeMediaUrl(urlOrPath: string): boolean {
  const trimmed = urlOrPath.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/images/") && !trimmed.includes("..")) {
    return true;
  }
  if (!SUPABASE_URL) return false;
  const expectedPrefix = `${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/${STORAGE_BUCKET}/`;
  return trimmed.startsWith(expectedPrefix);
}

export interface SignedUploadRequest {
  folder: UploadFolder;
  filename: string;
  contentType: string;
  fileSize: number;
}

export interface SignedUploadResult {
  signedUrl: string;
  token: string;
  path: string;
  publicUrl: string;
  bucket: string;
}

export function isAllowedImageMime(
  mime: string
): mime is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

function sanitizeBaseName(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "image";
}

export function buildSafeObjectPath(
  folder: UploadFolder,
  filename: string,
  contentType: AllowedImageMimeType
): string {
  const baseName = sanitizeBaseName(filename);
  const ext = MIME_TO_EXT[contentType];
  const stamp = Date.now().toString(36);
  const rand = crypto.randomBytes(4).toString("hex");
  return `${folder}/${stamp}-${rand}-${baseName}.${ext}`;
}

/**
 * Validates metadata and issues a short-lived Supabase Signed Upload URL.
 * Binary image bytes never pass through the Next.js / Vercel server.
 */
export async function createSignedImageUploadUrl(
  input: SignedUploadRequest
): Promise<SignedUploadResult> {
  if (
    input.folder !== "products" &&
    input.folder !== "avatars" &&
    input.folder !== "brands"
  ) {
    throw new Error("Folder upload tidak diizinkan.");
  }
  if (!isAllowedImageMime(input.contentType)) {
    throw new Error("Format file harus JPG, PNG, atau WebP.");
  }
  if (
    !Number.isFinite(input.fileSize) ||
    input.fileSize <= 0 ||
    input.fileSize > MAX_IMAGE_FILE_SIZE_BYTES
  ) {
    throw new Error("Ukuran gambar maksimal 3 MB.");
  }

  const client = getSupabaseServiceClient();
  if (!client) {
    throw new Error(
      "Supabase Storage belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env."
    );
  }

  const objectPath = buildSafeObjectPath(
    input.folder,
    input.filename,
    input.contentType
  );

  const { data, error } = await client.storage
    .from(STORAGE_BUCKET)
    .createSignedUploadUrl(objectPath, { upsert: false });

  if (error || !data) {
    throw new Error(
      `Gagal membuat Signed Upload URL: ${error?.message || "unknown error"}`
    );
  }

  const { data: urlData } = client.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
    publicUrl: urlData.publicUrl,
    bucket: STORAGE_BUCKET,
  };
}

/**
 * Deletes an object from Supabase Storage (used when replacing/deleting a product photo or avatar).
 */
export async function deletePublicMedia(filePath: string): Promise<void> {
  const client = getSupabaseServiceClient();
  if (!client || !filePath) return;
  const cleanPath = filePath.replace(/^\/+/, "");
  await client.storage.from(STORAGE_BUCKET).remove([cleanPath]);
}
