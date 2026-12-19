import fs from "node:fs";
import path from "node:path";

type CheckStatus = "PASS" | "WARN" | "FAIL" | "INFO";

interface CheckResult {
  section: string;
  label: string;
  status: CheckStatus;
  detail: string;
}

const results: CheckResult[] = [];

function record(
  section: string,
  label: string,
  status: CheckStatus,
  detail: string
) {
  results.push({ section, label, status, detail });
  const icon =
    status === "PASS"
      ? "[PASS]"
      : status === "WARN"
        ? "[WARN]"
        : status === "FAIL"
          ? "[FAIL]"
          : "[INFO]";
  console.log(`  ${icon} ${label}: ${detail}`);
}

/**
 * Loads .env then .env.local without overriding variables already set in the shell
 * (matches Next.js precedence: shell env > .env.local > .env).
 */
function loadEnvFiles(rootDir: string): string[] {
  const loadedFiles: string[] = [];
  const shellKeys = new Set(Object.keys(process.env));
  const files = [".env", ".env.local"];

  for (const filename of files) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;

    const raw = fs.readFileSync(filePath, "utf8");
    for (const rawLine of raw.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;

      const eqIndex = line.indexOf("=");
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
      if (shellKeys.has(key)) continue;

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
        (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
      ) {
        value = value.slice(1, -1);
      } else {
        const commentIdx = value.indexOf(" #");
        if (commentIdx !== -1) {
          value = value.slice(0, commentIdx).trim();
        }
      }

      process.env[key] = value;
    }

    loadedFiles.push(filename);
  }

  return loadedFiles;
}

function maskSecret(value: string): string {
  if (!value) return "(kosong)";
  if (value.length <= 10) return "***";
  return `${value.slice(0, 6)}...${value.slice(-4)} (${value.length} chars)`;
}

function maskDatabaseUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const port = parsed.port ? `:${parsed.port}` : "";
    const db = parsed.pathname || "/";
    return `${parsed.protocol}//${parsed.username || "user"}:***@${parsed.hostname}${port}${db}${parsed.search}`;
  } catch {
    return "(format URL tidak valid)";
  }
}

function isPlaceholder(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    lower.includes("<project_ref>") ||
    lower.includes("<password>") ||
    lower.includes("your-") ||
    lower.includes("replace-me")
  );
}

function formatShortError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return "unknown error";
  // Prisma errors often end with the actual root-cause line
  return lines.length > 1 ? lines[lines.length - 1] : lines[0];
}

// 1x1 transparent PNG (67 bytes) for optional --test-upload smoke test
const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

async function verifyEnvFormat() {
  console.log("\n1. Cek Variabel & Format Environment");

  const dbUrl = (process.env.DATABASE_URL || "").trim();
  const directUrl = (process.env.DIRECT_URL || "").trim();
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  const bucket = (
    process.env.SUPABASE_STORAGE_BUCKET || "youngyummi-media"
  ).trim();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();

  // DATABASE_URL
  if (!dbUrl || isPlaceholder(dbUrl)) {
    record(
      "env",
      "DATABASE_URL",
      "FAIL",
      "Belum diisi atau masih berisi placeholder."
    );
  } else {
    try {
      const parsed = new URL(dbUrl);
      const isPg =
        parsed.protocol === "postgresql:" || parsed.protocol === "postgres:";
      if (!isPg) {
        record(
          "env",
          "DATABASE_URL",
          "FAIL",
          `Protocol harus postgresql:// atau postgres:// (terdeteksi ${parsed.protocol}).`
        );
      } else if (
        parsed.hostname.includes("pooler.supabase.com") &&
        parsed.port === "6543" &&
        parsed.searchParams.get("pgbouncer") !== "true"
      ) {
        record(
          "env",
          "DATABASE_URL",
          "FAIL",
          "Transaction Pooler (:6543) wajib menyertakan ?pgbouncer=true untuk Prisma."
        );
      } else {
        record("env", "DATABASE_URL", "PASS", maskDatabaseUrl(dbUrl));
      }
    } catch {
      record(
        "env",
        "DATABASE_URL",
        "FAIL",
        "Format URL tidak valid. Jika password mengandung @, #, ?, /, atau %, wajib di-URL-encode."
      );
    }
  }

  // DIRECT_URL
  if (!directUrl || isPlaceholder(directUrl)) {
    record(
      "env",
      "DIRECT_URL",
      "FAIL",
      "Belum diisi atau masih berisi placeholder (wajib untuk prisma migrate)."
    );
  } else {
    try {
      const parsed = new URL(directUrl);
      const isPg =
        parsed.protocol === "postgresql:" || parsed.protocol === "postgres:";
      if (!isPg) {
        record(
          "env",
          "DIRECT_URL",
          "FAIL",
          `Protocol harus postgresql:// atau postgres:// (terdeteksi ${parsed.protocol}).`
        );
      } else if (
        parsed.port === "5432" &&
        parsed.searchParams.get("pgbouncer") === "true"
      ) {
        record(
          "env",
          "DIRECT_URL",
          "WARN",
          "DIRECT_URL (:5432) sebaiknya tidak memakai pgbouncer=true."
        );
      } else if (/^db\.[a-z0-9]+\.supabase\.co$/i.test(parsed.hostname)) {
        record(
          "env",
          "DIRECT_URL",
          "WARN",
          `${maskDatabaseUrl(directUrl)} — host db.<ref>.supabase.co bersifat IPv6-only; untuk Vercel/IPv4 disarankan pakai Session Pooler (:5432).`
        );
      } else {
        record("env", "DIRECT_URL", "PASS", maskDatabaseUrl(directUrl));
      }
    } catch {
      record(
        "env",
        "DIRECT_URL",
        "FAIL",
        "Format URL tidak valid. Cek encoding karakter spesial pada password."
      );
    }
  }

  // NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl || isPlaceholder(supabaseUrl)) {
    record(
      "env",
      "NEXT_PUBLIC_SUPABASE_URL",
      "FAIL",
      "Belum diisi. Ambil Project URL dari Supabase -> Project Settings -> Data API."
    );
  } else {
    try {
      const parsed = new URL(supabaseUrl);
      if (parsed.protocol !== "https:") {
        record(
          "env",
          "NEXT_PUBLIC_SUPABASE_URL",
          "FAIL",
          "Harus menggunakan https://."
        );
      } else if (parsed.pathname !== "/" && parsed.pathname !== "") {
        record(
          "env",
          "NEXT_PUBLIC_SUPABASE_URL",
          "FAIL",
          `Jangan sertakan path tambahan ("${parsed.pathname}"). Gunakan base URL saja: ${parsed.origin}`
        );
      } else if (!parsed.hostname.endsWith(".supabase.co")) {
        record(
          "env",
          "NEXT_PUBLIC_SUPABASE_URL",
          "WARN",
          `URL terisi (${parsed.origin}), bukan domain *.supabase.co (abaikan jika pakai custom domain).`
        );
      } else {
        record("env", "NEXT_PUBLIC_SUPABASE_URL", "PASS", parsed.origin);
      }
    } catch {
      record(
        "env",
        "NEXT_PUBLIC_SUPABASE_URL",
        "FAIL",
        "Format URL tidak valid."
      );
    }
  }

  // SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey || isPlaceholder(serviceKey)) {
    record(
      "env",
      "SUPABASE_SERVICE_ROLE_KEY",
      "FAIL",
      "Belum diisi. Ambil service_role / sb_secret_... dari Supabase -> Project Settings -> API Keys."
    );
  } else if (serviceKey.startsWith("sb_publishable_")) {
    record(
      "env",
      "SUPABASE_SERVICE_ROLE_KEY",
      "FAIL",
      "Terdeteksi publishable key (sb_publishable_). Wajib gunakan service_role atau sb_secret_ key."
    );
  } else if (anonKey && serviceKey === anonKey) {
    record(
      "env",
      "SUPABASE_SERVICE_ROLE_KEY",
      "FAIL",
      "Nilainya sama persis dengan NEXT_PUBLIC_SUPABASE_ANON_KEY. Gunakan service_role / secret key."
    );
  } else if (
    !serviceKey.startsWith("eyJ") &&
    !serviceKey.startsWith("sb_secret_")
  ) {
    record(
      "env",
      "SUPABASE_SERVICE_ROLE_KEY",
      "WARN",
      `Format tidak umum (${maskSecret(serviceKey)}). Pastikan benar-benar service_role atau sb_secret_ key.`
    );
  } else {
    record("env", "SUPABASE_SERVICE_ROLE_KEY", "PASS", maskSecret(serviceKey));
  }

  // SUPABASE_STORAGE_BUCKET
  if (!/^[a-z0-9][a-z0-9._-]{1,61}[a-z0-9]$/.test(bucket)) {
    record(
      "env",
      "SUPABASE_STORAGE_BUCKET",
      "FAIL",
      `Nama bucket "${bucket}" tidak valid.`
    );
  } else {
    record("env", "SUPABASE_STORAGE_BUCKET", "PASS", bucket);
  }

  // NEXT_PUBLIC_SUPABASE_ANON_KEY (required for Supabase Auth in Phase 2)
  if (!anonKey || isPlaceholder(anonKey)) {
    record(
      "env",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "FAIL",
      "Wajib diisi untuk Supabase Auth Admin Dashboard."
    );
  } else {
    record(
      "env",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "PASS",
      maskSecret(anonKey)
    );
  }

  // NEXT_PUBLIC_SITE_URL
  if (!siteUrl) {
    record(
      "env",
      "NEXT_PUBLIC_SITE_URL",
      "WARN",
      "Kosong. Disarankan isi http://localhost:3000 (lokal) atau URL domain Vercel (production)."
    );
  } else {
    try {
      const parsed = new URL(siteUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        record(
          "env",
          "NEXT_PUBLIC_SITE_URL",
          "FAIL",
          "Harus diawali http:// atau https://."
        );
      } else {
        record("env", "NEXT_PUBLIC_SITE_URL", "PASS", parsed.origin);
      }
    } catch {
      record("env", "NEXT_PUBLIC_SITE_URL", "FAIL", "Format URL tidak valid.");
    }
  }

  // ADMIN_ALLOWED_EMAILS (recommended production security allowlist)
  const allowedAdmins = (process.env.ADMIN_ALLOWED_EMAILS || "").trim();
  if (!allowedAdmins) {
    record(
      "env",
      "ADMIN_ALLOWED_EMAILS",
      "WARN",
      "Belum diset. Disarankan isi email admin di Vercel + matikan public signup di Supabase Auth."
    );
  } else {
    const count = allowedAdmins
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean).length;
    record(
      "env",
      "ADMIN_ALLOWED_EMAILS",
      "PASS",
      `${count} email admin terdaftar.`
    );
  }
}

async function verifyDatabase() {
  console.log("\n2. Cek Koneksi PostgreSQL & Status Skema (Prisma)");

  const dbUrl = (process.env.DATABASE_URL || "").trim();
  if (!dbUrl || isPlaceholder(dbUrl)) {
    record(
      "db",
      "Koneksi Database",
      "FAIL",
      "Dilewati karena DATABASE_URL belum diisi."
    );
    return;
  }

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();

  try {
    await prisma.$queryRaw`SELECT 1`;
    record("db", "Koneksi Database", "PASS", "PostgreSQL merespons SELECT 1.");

    try {
      const [productCount, faqCount, testimonialCount, setting] =
        await Promise.all([
          prisma.product.count(),
          prisma.faqItem.count(),
          prisma.testimonial.count(),
          prisma.storeSetting.findUnique({ where: { id: "default" } }),
        ]);

      if (
        productCount > 0 &&
        faqCount > 0 &&
        testimonialCount > 0 &&
        setting
      ) {
        record(
          "db",
          "Tabel & Data Seed",
          "PASS",
          `Tabel siap (products=${productCount}, faqs=${faqCount}, testimonials=${testimonialCount}, storeSetting=OK).`
        );
      } else {
        record(
          "db",
          "Tabel & Data Seed",
          "WARN",
          `Tabel ada tapi data belum lengkap (products=${productCount}, faqs=${faqCount}, testimonials=${testimonialCount}, storeSetting=${setting ? "OK" : "kosong"}). Jalankan: npm run db:seed`
        );
      }
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "P2021") {
        record(
          "db",
          "Tabel & Data Seed",
          "WARN",
          "Database tersambung, tetapi tabel belum dimigrasi. Jalankan: npm run db:deploy && npm run db:seed"
        );
      } else {
        record("db", "Tabel & Data Seed", "FAIL", formatShortError(err));
      }
    }
  } catch (err: unknown) {
    record(
      "db",
      "Koneksi Database",
      "FAIL",
      `Gagal terhubung ke PostgreSQL: ${formatShortError(err)}`
    );
  } finally {
    await prisma.$disconnect();
  }
}

async function verifySupabaseStorage(runUploadSmokeTest: boolean) {
  console.log("\n3. Cek Supabase Storage Bucket & Signed Upload URL");

  const storage = await import("../src/lib/storage");

  if (!storage.isSupabaseStorageConfigured()) {
    record(
      "storage",
      "Konfigurasi Supabase Storage",
      "FAIL",
      "NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diisi."
    );
    return;
  }

  const client = storage.getSupabaseServiceClient();
  if (!client) {
    record(
      "storage",
      "Supabase Service Client",
      "FAIL",
      "Gagal inisialisasi Supabase client."
    );
    return;
  }

  // 3a. Inspect bucket metadata
  const { data: bucketData, error: bucketError } =
    await client.storage.getBucket(storage.STORAGE_BUCKET);

  if (bucketError || !bucketData) {
    record(
      "storage",
      `Bucket "${storage.STORAGE_BUCKET}"`,
      "FAIL",
      `Tidak dapat mengakses bucket: ${bucketError?.message || "bucket tidak ditemukan"}. Cek nama bucket & SUPABASE_SERVICE_ROLE_KEY.`
    );
    return;
  }

  record(
    "storage",
    `Bucket "${bucketData.name}"`,
    "PASS",
    "Ditemukan dan dapat diakses dengan service role key."
  );

  // Check public flag
  if (bucketData.public) {
    record("storage", "Bucket Public Access", "PASS", "Public bucket = ON.");
  } else {
    record(
      "storage",
      "Bucket Public Access",
      "FAIL",
      "Public bucket = OFF. Aktifkan Public bucket agar foto produk bisa tampil di website."
    );
  }

  // Check file size limit
  const limitBytes = bucketData.file_size_limit;
  if (limitBytes === storage.MAX_IMAGE_FILE_SIZE_BYTES) {
    record("storage", "Batas Ukuran File", "PASS", "3 MB (3.145.728 bytes).");
  } else if (typeof limitBytes === "number" && limitBytes > 0) {
    const mb = (limitBytes / (1024 * 1024)).toFixed(2);
    record(
      "storage",
      "Batas Ukuran File",
      limitBytes <= 5 * 1024 * 1024 ? "PASS" : "WARN",
      `${mb} MB (rekomendasi proyek: 3 MB).`
    );
  } else {
    record(
      "storage",
      "Batas Ukuran File",
      "WARN",
      "Belum dibatasi di level bucket (rekomendasi: 3 MB)."
    );
  }

  // Check allowed MIME types
  const allowedMimes = bucketData.allowed_mime_types ?? [];
  const requiredMimes = [...storage.ALLOWED_IMAGE_MIME_TYPES];
  if (allowedMimes.length === 0) {
    record(
      "storage",
      "Allowed MIME Types",
      "WARN",
      "Belum dibatasi di level bucket (rekomendasi: image/jpeg, image/png, image/webp)."
    );
  } else {
    const missing = requiredMimes.filter(
      (mime) =>
        !allowedMimes.includes(mime) && !allowedMimes.includes("image/*")
    );
    if (missing.length === 0) {
      record(
        "storage",
        "Allowed MIME Types",
        "PASS",
        allowedMimes.join(", ")
      );
    } else {
      record(
        "storage",
        "Allowed MIME Types",
        "FAIL",
        `Tipe wajib belum diizinkan di bucket: ${missing.join(", ")} (terpasang: ${allowedMimes.join(", ")}).`
      );
    }
  }

  // 3b. Issue a Signed Upload URL (does not write any file unless --test-upload is enabled)
  let signed: Awaited<
    ReturnType<typeof storage.createSignedImageUploadUrl>
  > | null = null;

  try {
    signed = await storage.createSignedImageUploadUrl({
      folder: "products",
      filename: "env-check.png",
      contentType: "image/png",
      fileSize: 67,
    });
    record(
      "storage",
      "Signed Upload URL",
      "PASS",
      `Berhasil diterbitkan untuk path "${signed.path}" (tanpa menulis file).`
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    record("storage", "Signed Upload URL", "FAIL", message);
    return;
  }

  // 3c. Optional end-to-end direct PUT + public GET + cleanup
  if (!runUploadSmokeTest) {
    record(
      "storage",
      "Direct Upload Smoke Test",
      "INFO",
      "Dilewati. Jalankan `npm run env:check -- --test-upload` jika ingin tes upload + hapus file 1x1 PNG."
    );
    return;
  }

  const pngBytes = Buffer.from(TINY_PNG_BASE64, "base64");
  let uploaded = false;

  try {
    const putRes = await fetch(signed.signedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "image/png",
        "x-upsert": "false",
      },
      body: pngBytes,
    });

    if (!putRes.ok) {
      const errText = await putRes.text().catch(() => "");
      record(
        "storage",
        "Direct Upload PUT",
        "FAIL",
        `HTTP ${putRes.status} ${putRes.statusText} ${errText.slice(0, 120)}`
      );
      return;
    }

    uploaded = true;
    record(
      "storage",
      "Direct Upload PUT",
      "PASS",
      `Berhasil upload 1x1 PNG (${pngBytes.byteLength} bytes) langsung ke bucket.`
    );

    const getRes = await fetch(signed.publicUrl, { method: "GET" });
    const contentType = getRes.headers.get("content-type") || "";
    if (getRes.ok && contentType.startsWith("image/png")) {
      record(
        "storage",
        "Public URL Read",
        "PASS",
        `HTTP ${getRes.status} (${contentType}) dapat diakses publik.`
      );
    } else {
      record(
        "storage",
        "Public URL Read",
        "FAIL",
        `HTTP ${getRes.status} (${contentType || "no content-type"}).`
      );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    record("storage", "Direct Upload Smoke Test", "FAIL", message);
  } finally {
    if (uploaded) {
      try {
        await storage.deletePublicMedia(signed.path);
        record(
          "storage",
          "Cleanup File Uji",
          "PASS",
          `File uji "${signed.path}" langsung dihapus dari bucket.`
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        record(
          "storage",
          "Cleanup File Uji",
          "WARN",
          `Gagal menghapus file uji "${signed.path}": ${message}`
        );
      }
    }
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const runUploadSmokeTest = args.has("--test-upload");

  const rootDir = process.cwd();
  const loadedFiles = loadEnvFiles(rootDir);

  console.log("============================================================");
  console.log("  YoungYummi Environment Verification (`npm run env:check`)");
  console.log("============================================================");
  console.log(
    `  File env dibaca : ${loadedFiles.length > 0 ? loadedFiles.join(", ") : "(hanya environment shell)"}`
  );
  console.log(
    `  Mode upload test: ${runUploadSmokeTest ? "AKTIF (--test-upload)" : "Nonaktif (read-only)"}`
  );

  await verifyEnvFormat();
  await verifyDatabase();
  await verifySupabaseStorage(runUploadSmokeTest);

  const passCount = results.filter((r) => r.status === "PASS").length;
  const warnCount = results.filter((r) => r.status === "WARN").length;
  const failCount = results.filter((r) => r.status === "FAIL").length;
  const infoCount = results.filter((r) => r.status === "INFO").length;

  console.log("\n============================================================");
  console.log(
    `  RINGKASAN: ${passCount} PASS | ${warnCount} WARN | ${failCount} FAIL | ${infoCount} INFO`
  );
  console.log("============================================================\n");

  if (failCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Unexpected error in verify-env:", err);
  process.exit(1);
});
