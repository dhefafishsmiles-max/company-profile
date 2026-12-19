"use client";

export const CLIENT_ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const CLIENT_MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
const UPLOAD_TIMEOUT_MS = 30_000;

export interface SignedUploadTicket {
  signedUrl: string;
  token: string;
  path: string;
  publicUrl: string;
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = UPLOAD_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        "Waktu unggah habis (timeout). Periksa koneksi internet lalu coba lagi."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validates an image file on the client before requesting a Signed Upload URL.
 */
export function validateImageFile(file: File): string | null {
  if (!(CLIENT_ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Format gambar harus JPG, PNG, atau WebP.";
  }
  if (file.size <= 0 || file.size > CLIENT_MAX_IMAGE_BYTES) {
    return "Ukuran gambar maksimal 3 MB.";
  }
  return null;
}

/**
 * Uploads binary file bytes directly from the browser to Supabase Storage
 * using a server-issued Signed Upload URL (zero server proxying).
 */
export async function uploadFileWithSignedUrl(
  signedUrl: string,
  file: File
): Promise<void> {
  const res = await fetchWithTimeout(signedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
      "x-upsert": "false",
    },
    body: file,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Gagal mengunggah file langsung ke bucket (${res.status})${detail ? `: ${detail}` : ""}`
    );
  }
}

/**
 * End-to-end client helper:
 * 1. Requests a short-lived Signed Upload URL from the protected Next.js API (JSON metadata only).
 * 2. Streams the binary File directly from browser -> Supabase Storage bucket.
 * 3. Returns `{ publicUrl, path }` ready to persist in PostgreSQL.
 */
export async function uploadImageDirectToBucket(
  file: File,
  folder: "products" | "avatars",
  signedUrlEndpoint = "/api/admin/storage/signed-upload"
): Promise<{ publicUrl: string; path: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ticketRes = await fetchWithTimeout(
    signedUrlEndpoint,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        folder,
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
      }),
    },
    15_000
  );

  if (!ticketRes.ok) {
    const errBody = await ticketRes.json().catch(() => ({}));
    throw new Error(
      (errBody as { error?: string }).error ||
        `Gagal meminta URL upload (${ticketRes.status}).`
    );
  }

  const ticket = (await ticketRes.json()) as SignedUploadTicket;
  await uploadFileWithSignedUrl(ticket.signedUrl, file);

  return {
    publicUrl: ticket.publicUrl,
    path: ticket.path,
  };
}
