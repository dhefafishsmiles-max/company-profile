import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "youngyummi-media";

let cachedAdminClient: SupabaseClient | null = null;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(SUPABASE_URL && (SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY));
}

export function getSupabaseStorageClient(): SupabaseClient | null {
  if (!isSupabaseStorageConfigured()) return null;
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
  }
  return cachedAdminClient;
}

/**
 * Resolves a stored media URL:
 * - Absolute HTTP(S) URLs (including Supabase Storage public URLs) pass through unchanged.
 * - Local `/images/...` paths stay relative to `public/`.
 * - Bare Supabase object paths (e.g. `products/dimsum.png`) resolve against the configured public bucket.
 */
export function resolveMediaUrl(urlOrPath: string): string {
  if (!urlOrPath) return "/images/products/dimsum-kukus.png";
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  if (urlOrPath.startsWith("/")) {
    return urlOrPath;
  }
  if (SUPABASE_URL) {
    const base = SUPABASE_URL.replace(/\/+$/, "");
    const cleanPath = urlOrPath.replace(/^\/+/, "");
    return `${base}/storage/v1/object/public/${STORAGE_BUCKET}/${cleanPath}`;
  }
  return `/${urlOrPath}`;
}

export async function uploadPublicMedia(
  filePath: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<{ path: string; publicUrl: string }> {
  const client = getSupabaseStorageClient();
  if (!client) {
    throw new Error(
      "Supabase Storage belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env."
    );
  }

  const { data, error } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, body, { contentType, upsert: true });

  if (error) {
    throw new Error(`Gagal mengunggah ke Supabase Storage: ${error.message}`);
  }

  const { data: urlData } = client.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: urlData.publicUrl,
  };
}

export async function deletePublicMedia(filePath: string): Promise<void> {
  const client = getSupabaseStorageClient();
  if (!client || !filePath) return;
  await client.storage.from(STORAGE_BUCKET).remove([filePath]);
}
