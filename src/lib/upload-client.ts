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
 * Optimizes an uploaded image client-side into WebP before streaming it to Supabase Storage.
 * Falls back gracefully to the original file if Canvas conversion fails or produces a larger blob.
 */
export async function compressImageToWebP(
  file: File,
  maxWidth = 1200,
  quality = 0.84
): Promise<File> {
  if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    try {
      const scale =
        bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
      const targetW = Math.max(1, Math.round(bitmap.width * scale));
      const targetH = Math.max(1, Math.round(bitmap.height * scale));

      // Skip re-encoding if already small WebP within target dimensions
      if (
        file.type === "image/webp" &&
        scale === 1 &&
        file.size <= 250 * 1024
      ) {
        return file;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality)
      );

      if (!blob || blob.size === 0) return file;
      if (file.type === "image/webp" && blob.size >= file.size) {
        return file;
      }

      const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
      return new File([blob], `${baseName}.webp`, {
        type: "image/webp",
        lastModified: Date.now(),
      });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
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
 * 1. Validates and compresses image to WebP in-browser (saves bandwidth & Storage quota).
 * 2. Requests a short-lived Signed Upload URL from the protected Next.js API (JSON metadata only).
 * 3. Streams the WebP File directly from browser -> Supabase Storage bucket.
 * 4. Returns `{ publicUrl, path }` ready to persist in PostgreSQL.
 */
export async function uploadImageDirectToBucket(
  file: File,
  folder: "products" | "avatars" | "brands",
  signedUrlEndpoint = "/api/admin/storage/signed-upload"
): Promise<{ publicUrl: string; path: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const maxWidth = folder === "avatars" ? 512 : folder === "brands" ? 640 : 1200;
  const quality = folder === "brands" ? 0.9 : 0.84;
  const optimizedFile = await compressImageToWebP(file, maxWidth, quality);

  const ticketRes = await fetchWithTimeout(
    signedUrlEndpoint,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        folder,
        filename: optimizedFile.name,
        contentType: optimizedFile.type,
        fileSize: optimizedFile.size,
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
  await uploadFileWithSignedUrl(ticket.signedUrl, optimizedFile);

  return {
    publicUrl: ticket.publicUrl,
    path: ticket.path,
  };
}
