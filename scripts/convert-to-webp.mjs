import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();

// ONLY the 15 actively used PNG assets in public/images/
// Unused PNGs (hero-sumpit, maskot-hati, peta-contoh, logo-dhedimsum, motif-kotak)
// are intentionally left untouched per user decision.
const TARGETS = [
  {
    src: "public/images/logo-youngyummi.png",
    maxWidth: 560,
    quality: 90,
    alphaQuality: 95,
    effort: 6,
  },
  // Products (alpha PNGs -> WebP)
  {
    src: "public/images/products/dimsum-kukus.png",
    maxWidth: 900,
    quality: 84,
    alphaQuality: 92,
    effort: 6,
  },
  {
    src: "public/images/products/dimsum-goreng-keju-lumer.png",
    maxWidth: 900,
    quality: 84,
    alphaQuality: 92,
    effort: 6,
  },
  {
    src: "public/images/products/dimsum-kuah-keju-creamy.png",
    maxWidth: 900,
    quality: 84,
    alphaQuality: 92,
    effort: 6,
  },
  // Illustrations & Heroes (alpha PNGs -> WebP)
  {
    src: "public/images/illustrations/hero-rumah.png",
    maxWidth: 1120,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/hero-trio.png",
    maxWidth: 1000,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/hero-produk.png",
    maxWidth: 1080,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/hero-cara-pesan.png",
    maxWidth: 1080,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/dapur.png",
    maxWidth: 1080,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/kemitraan.png",
    maxWidth: 1080,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/maskot-faq.png",
    maxWidth: 900,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/maskot-whatsapp.png",
    maxWidth: 720,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  {
    src: "public/images/illustrations/tas-dan-ponsel.png",
    maxWidth: 720,
    quality: 84,
    alphaQuality: 90,
    effort: 6,
  },
  // Halal Certificates (keep native resolution so fine text stays crisp!)
  {
    src: "public/images/certificates/sertifikat-dhedimsum.png",
    maxWidth: null,
    quality: 88,
    alphaQuality: 100,
    effort: 6,
  },
  {
    src: "public/images/certificates/lampiran-dhedimsum.png",
    maxWidth: null,
    quality: 88,
    alphaQuality: 100,
    effort: 6,
  },
];

async function generateAppIcons() {
  const logoSrc = path.join(ROOT, "public/images/logo-youngyummi.png");
  if (!fs.existsSync(logoSrc)) {
    throw new Error(`Missing logo source: ${logoSrc}`);
  }

  const iconSpecs = [
    { out: "src/app/apple-icon.png", size: 180, pad: 14, bg: { r: 255, g: 248, b: 239, alpha: 1 } },
    { out: "src/app/icon.png", size: 512, pad: 36, bg: { r: 255, g: 248, b: 239, alpha: 1 } },
  ];

  for (const spec of iconSpecs) {
    const inner = spec.size - spec.pad * 2;
    const resizedLogo = await sharp(logoSrc)
      .resize({ width: inner, height: inner, fit: "inside", withoutEnlargement: true })
      .toBuffer();

    await sharp({
      create: {
        width: spec.size,
        height: spec.size,
        channels: 4,
        background: spec.bg,
      },
    })
      .composite([{ input: resizedLogo, gravity: "center" }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(ROOT, spec.out));

    const kb = (fs.statSync(path.join(ROOT, spec.out)).size / 1024).toFixed(1);
    console.log(`[ICON] ${spec.out} (${spec.size}x${spec.size}) -> ${kb} KB`);
  }
}

async function convertPngTargets() {
  let totalBefore = 0;
  let totalAfter = 0;

  for (const item of TARGETS) {
    const srcAbs = path.join(ROOT, item.src);
    if (!fs.existsSync(srcAbs)) {
      console.log(`[SKIP] Missing: ${item.src}`);
      continue;
    }

    const destRel = item.src.replace(/\.png$/i, ".webp");
    const destAbs = path.join(ROOT, destRel);
    const beforeBytes = fs.statSync(srcAbs).size;

    let pipeline = sharp(srcAbs);
    if (item.maxWidth) {
      pipeline = pipeline.resize({
        width: item.maxWidth,
        withoutEnlargement: true,
      });
    }

    await pipeline
      .webp({
        quality: item.quality,
        alphaQuality: item.alphaQuality,
        effort: item.effort,
      })
      .toFile(destAbs);

    const afterBytes = fs.statSync(destAbs).size;
    totalBefore += beforeBytes;
    totalAfter += afterBytes;

    const pct = ((1 - afterBytes / beforeBytes) * 100).toFixed(1);
    console.log(
      `[WEBP] ${item.src} (${(beforeBytes / 1024).toFixed(1)} KB) -> ${destRel} (${(afterBytes / 1024).toFixed(1)} KB, -${pct}%)`
    );

    fs.unlinkSync(srcAbs);
  }

  console.log(
    `\n[TOTAL PNG->WEBP] ${(totalBefore / 1024 / 1024).toFixed(2)} MB -> ${(totalAfter / 1024 / 1024).toFixed(2)} MB (-${((1 - totalAfter / totalBefore) * 100).toFixed(1)}%)`
  );
}

async function optimizePolaroidSvg() {
  const svgAbs = path.join(
    ROOT,
    "public/images/illustrations/polaroid-dhedimsum.svg"
  );
  if (!fs.existsSync(svgAbs)) return;

  const original = fs.readFileSync(svgAbs, "utf8");
  const beforeBytes = Buffer.byteLength(original, "utf8");
  const regex = /data:image\/png;base64,([A-Za-z0-9+/=]+)/g;
  const matches = [...original.matchAll(regex)];

  if (matches.length === 0) {
    console.log("[SVG] polaroid-dhedimsum.svg already has no embedded PNGs.");
    return;
  }

  let updated = original;
  for (let i = 0; i < matches.length; i++) {
    const fullMatch = matches[i][0];
    const b64 = matches[i][1];
    const inputBuf = Buffer.from(b64, "base64");
    const webpBuf = await sharp(inputBuf)
      .resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 80, alphaQuality: 90, effort: 6 })
      .toBuffer();

    const replacement = `data:image/webp;base64,${webpBuf.toString("base64")}`;
    updated = updated.replace(fullMatch, replacement);
    console.log(
      `[SVG-EMBED ${i + 1}] ${(inputBuf.length / 1024).toFixed(1)} KB PNG -> ${(webpBuf.length / 1024).toFixed(1)} KB WebP`
    );
  }

  fs.writeFileSync(svgAbs, updated, "utf8");
  const afterBytes = Buffer.byteLength(updated, "utf8");
  console.log(
    `[SVG] polaroid-dhedimsum.svg: ${(beforeBytes / 1024).toFixed(1)} KB -> ${(afterBytes / 1024).toFixed(1)} KB (-${((1 - afterBytes / beforeBytes) * 100).toFixed(1)}%)`
  );
}

async function main() {
  await generateAppIcons();
  await convertPngTargets();
  await optimizePolaroidSvg();
}

main().catch((err) => {
  console.error("Conversion error:", err);
  process.exit(1);
});
