import { PrismaClient, FaqCategory, TestimonialStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 0. Seed default ProductLine (Dhedimsum)
  const dhedimsumLine = await prisma.productLine.upsert({
    where: { slug: "dhedimsum" },
    update: {
      name: "Dhedimsum",
      description:
        "Tiga pilihan dimsum dari YoungYummi. Pilih satu atau beberapa varian sekaligus.",
      logoUrl: "/images/logo-dhedimsum.webp",
      isVisible: true,
      sortOrder: 1,
    },
    create: {
      id: "line-dhedimsum",
      slug: "dhedimsum",
      name: "Dhedimsum",
      description:
        "Tiga pilihan dimsum dari YoungYummi. Pilih satu atau beberapa varian sekaligus.",
      logoUrl: "/images/logo-dhedimsum.webp",
      isVisible: true,
      sortOrder: 1,
    },
  });

  // 1. Seed 3 official Dhedimsum products (URD v1.1 P01-P03)
  const products = [
    {
      slug: "dimsum-kukus",
      productLineId: dhedimsumLine.id,
      name: "Dimsum Kukus",
      description: "Lembut dengan isian gurih.",
      price: 15000,
      portionQty: 4,
      portionUnit: "buah",
      imageUrl: "/images/products/dimsum-kukus.webp",
      isVisible: true,
      sortOrder: 1,
    },
    {
      slug: "dimsum-goreng-keju-lumer",
      productLineId: dhedimsumLine.id,
      name: "Dimsum Goreng Keju Lumer",
      description: "Renyah di luar, keju lumer di dalam.",
      price: 17000,
      portionQty: 3,
      portionUnit: "buah",
      imageUrl: "/images/products/dimsum-goreng-keju-lumer.webp",
      isVisible: true,
      sortOrder: 2,
    },
    {
      slug: "dimsum-kuah-keju-creamy",
      productLineId: dhedimsumLine.id,
      name: "Dimsum Kuah Keju Creamy",
      description: "Kuah keju yang gurih dan lembut.",
      price: 20000,
      portionQty: 4,
      portionUnit: "buah",
      imageUrl: "/images/products/dimsum-kuah-keju-creamy.webp",
      isVisible: true,
      sortOrder: 3,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  // 2. Seed StoreSetting
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {
      whatsappNumber: "0896-2956-6759",
      whatsappE164: "6289629566759",
      instagramHandle: "@youngyummy.id",
      instagramUrl: "https://www.instagram.com/youngyummy.id/",
      areaLabel: "Bojongsoang, Kabupaten Bandung",
      fullAddress:
        "Komplek Suwarna Mas Residence No. 16, Jl. Cikoneng-Bojongsoang, Kecamatan Bojongsoang, Kabupaten Bandung.",
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Komplek+Suwarna+Mas+Residence+No.+16+Bojongsoang+Kabupaten+Bandung",
      operationalHours: "10.00-18.00 WIB",
      operationalOpen: "10.00",
      operationalClose: "18.00",
      preOrderRule: "Pre-order minimal H-1",
      minPreOrderDays: 1,
      isAcceptingPreOrder: true,
      shippingNote: "Pembeli memesan kurir dan menanggung ongkos kirim.",
    },
    create: {
      id: "default",
      whatsappNumber: "0896-2956-6759",
      whatsappE164: "6289629566759",
      instagramHandle: "@youngyummy.id",
      instagramUrl: "https://www.instagram.com/youngyummy.id/",
      areaLabel: "Bojongsoang, Kabupaten Bandung",
      fullAddress:
        "Komplek Suwarna Mas Residence No. 16, Jl. Cikoneng-Bojongsoang, Kecamatan Bojongsoang, Kabupaten Bandung.",
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Komplek+Suwarna+Mas+Residence+No.+16+Bojongsoang+Kabupaten+Bandung",
      operationalHours: "10.00-18.00 WIB",
      operationalOpen: "10.00",
      operationalClose: "18.00",
      preOrderRule: "Pre-order minimal H-1",
      minPreOrderDays: 1,
      isAcceptingPreOrder: true,
      shippingNote: "Pembeli memesan kurir dan menanggung ongkos kirim.",
    },
  });

  // 3. Seed 8 official FAQ items (4 featured on Beranda, all 8 on /faq)
  const faqs: Array<{
    slug: string;
    category: FaqCategory;
    question: string;
    answer: string;
    sortOrder: number;
    isFeatured: boolean;
  }> = [
    {
      slug: "kapan-harus-memesan",
      category: FaqCategory.PESANAN,
      question: "Kapan harus memesan?",
      answer:
        "Pesan paling lambat satu hari sebelum pengambilan (H-1). Untuk pengambilan hari Sabtu, pesan paling lambat hari Jumat.",
      sortOrder: 1,
      isFeatured: true,
    },
    {
      slug: "pesan-beberapa-varian",
      category: FaqCategory.PESANAN,
      question: "Bisa pesan beberapa varian sekaligus?",
      answer:
        "Bisa. Pilih varian yang kamu mau di halaman Produk, lalu buka Lihat Pesanan. Atur jumlah porsi setiap varian di keranjang. Kamu bisa menambah produk lain sebelum melanjutkan pesanan.",
      sortOrder: 2,
      isFeatured: true,
    },
    {
      slug: "kapan-pesanan-dikonfirmasi",
      category: FaqCategory.PESANAN,
      question: "Kapan pesanan saya dikonfirmasi?",
      answer:
        "Setelah meninjau pesanan, pilih Lanjut ke WhatsApp dan tekan Kirim di WhatsApp. Tunggu balasan tim YoungYummi untuk memastikan ketersediaan produk dan jadwal pengambilan.",
      sortOrder: 3,
      isFeatured: false,
    },
    {
      slug: "isi-satu-porsi-dhedimsum",
      category: FaqCategory.PRODUK,
      question: "Berapa isi satu porsi Dhedimsum?",
      answer:
        "Dimsum Kukus dan Dimsum Kuah Keju Creamy masing-masing berisi 4 buah per porsi. Dimsum Goreng Keju Lumer berisi 3 buah per porsi.",
      sortOrder: 4,
      isFeatured: false,
    },
    {
      slug: "lihat-sertifikat-halal",
      category: FaqCategory.PRODUK,
      question: "Di mana saya bisa melihat sertifikat halal?",
      answer:
        "Buka halaman Produk, lalu pilih Lihat sertifikat di bagian Sertifikat Halal. Kamu bisa melihat sertifikat Dhedimsum dan daftar produk yang tercantum di lampirannya.",
      sortOrder: 5,
      isFeatured: false,
    },
    {
      slug: "lokasi-pengambilan-pesanan",
      category: FaqCategory.PENGIRIMAN,
      question: "Di mana pesanan diambil?",
      answer:
        "Titik pengambilan berada di Bojongsoang, Kabupaten Bandung. Konfirmasikan waktu dan titik jemput dengan tim YoungYummi melalui WhatsApp sebelum memesan kurir.",
      sortOrder: 6,
      isFeatured: true,
    },
    {
      slug: "siapa-memesan-kurir",
      category: FaqCategory.PENGIRIMAN,
      question: "Siapa yang memesan kurir?",
      answer:
        "Kamu bisa memesan kurir online pilihanmu setelah tim YoungYummi mengonfirmasi pesanan, jadwal, dan titik jemput.",
      sortOrder: 7,
      isFeatured: true,
    },
    {
      slug: "siapa-menanggung-ongkir",
      category: FaqCategory.PENGIRIMAN,
      question: "Siapa yang menanggung ongkir?",
      answer:
        "Biaya pengiriman ditanggung pembeli. Subtotal di keranjang hanya mencakup harga produk. Ikuti tarif yang tertera di aplikasi kurir pilihanmu.",
      sortOrder: 8,
      isFeatured: false,
    },
  ];

  for (const faq of faqs) {
    await prisma.faqItem.upsert({
      where: { slug: faq.slug },
      update: faq,
      create: faq,
    });
  }

  // 4. Seed 3 sample testimonials (approved & flagged isSample so admin can hide/replace later)
  const seededProducts = await prisma.product.findMany({
    select: { id: true, slug: true },
  });
  const slugToId = new Map(seededProducts.map((p) => [p.slug, p.id]));

  const sampleTestimonials = [
    {
      id: "sample-t-kukus",
      customerName: "Contoh testimoni",
      productId: slugToId.get("dimsum-kukus") ?? null,
      productName: "Dimsum Kukus",
      productImage: "/images/products/dimsum-kukus.webp",
      rating: 5,
      quote:
        "Dimsumnya lembut. Begitu kotaknya dibuka, langsung jadi rebutan di rumah.",
      status: TestimonialStatus.APPROVED,
      isSample: true,
      sortOrder: 1,
    },
    {
      id: "sample-t-goreng",
      customerName: "Contoh testimoni",
      productId: slugToId.get("dimsum-goreng-keju-lumer") ?? null,
      productName: "Dimsum Goreng Keju Lumer",
      productImage: "/images/products/dimsum-goreng-keju-lumer.webp",
      rating: 5,
      quote:
        "Bagian luarnya renyah, pas digigit kejunya masih lumer. Ini favoritku!",
      status: TestimonialStatus.APPROVED,
      isSample: true,
      sortOrder: 2,
    },
    {
      id: "sample-t-kuah",
      customerName: "Contoh testimoni",
      productId: slugToId.get("dimsum-kuah-keju-creamy") ?? null,
      productName: "Dimsum Kuah Keju Creamy",
      productImage: "/images/products/dimsum-kuah-keju-creamy.webp",
      rating: 5,
      quote:
        "Kuah kejunya gurih. Aku suka celupin dimsumnya sampai kuahnya habis.",
      status: TestimonialStatus.APPROVED,
      isSample: true,
      sortOrder: 3,
    },
  ];

  for (const t of sampleTestimonials) {
    await prisma.testimonial.upsert({
      where: { id: t.id },
      update: {
        productId: t.productId,
        productName: t.productName,
        productImage: t.productImage,
      },
      create: t,
    });
  }

  console.log("Seeded 3 products, StoreSetting, 8 FAQ items, and 3 sample testimonials.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
