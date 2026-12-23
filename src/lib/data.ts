import { cache } from "react";
import { prisma } from "./prisma";
import { resolveMediaUrl } from "./storage";

export interface PublicProductLine {
  id: string;
  slug: string;
  name: string;
  description: string;
  logoUrl: string;
  sortOrder: number;
}

export interface PublicProduct {
  id: string;
  slug: string;
  productLineId: string;
  productLineName: string;
  name: string;
  description: string;
  price: number;
  portionQty: number;
  portionUnit: string;
  imageUrl: string;
  isAvailable: boolean;
  sortOrder: number;
}

export interface PublicStoreSetting {
  whatsappNumber: string;
  whatsappE164: string;
  instagramHandle: string;
  instagramUrl: string;
  areaLabel: string;
  fullAddress: string;
  googleMapsUrl: string;
  operationalHours: string;
  operationalOpen: string;
  operationalClose: string;
  preOrderRule: string;
  minPreOrderDays: number;
  isAcceptingPreOrder: boolean;
  shippingNote: string;
}

export interface PublicFaqItem {
  id: string;
  slug: string;
  category: "PESANAN" | "PRODUK" | "PENGIRIMAN";
  question: string;
  answer: string;
  sortOrder: number;
  isFeatured: boolean;
}

export interface PublicTestimonial {
  id: string;
  customerName: string;
  productId: string | null;
  productName: string;
  productImage: string;
  rating: number;
  quote: string;
  isSample: boolean;
  createdAt: string;
}

export const DEFAULT_STORE_SETTING: PublicStoreSetting = {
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
};

export const FALLBACK_PRODUCT_LINES: PublicProductLine[] = [
  {
    id: "line-dhedimsum",
    slug: "dhedimsum",
    name: "Dhedimsum",
    description:
      "Tiga pilihan dimsum dari YoungYummi. Pilih satu atau beberapa varian sekaligus.",
    logoUrl: "/images/logo-dhedimsum.webp",
    sortOrder: 1,
  },
];

export const FALLBACK_PRODUCTS: PublicProduct[] = [
  {
    id: "fallback-kukus",
    slug: "dimsum-kukus",
    productLineId: "line-dhedimsum",
    productLineName: "Dhedimsum",
    name: "Dimsum Kukus",
    description: "Lembut dengan isian gurih.",
    price: 15000,
    portionQty: 4,
    portionUnit: "buah",
    imageUrl: "/images/products/dimsum-kukus.webp",
    isAvailable: true,
    sortOrder: 1,
  },
  {
    id: "fallback-goreng",
    slug: "dimsum-goreng-keju-lumer",
    productLineId: "line-dhedimsum",
    productLineName: "Dhedimsum",
    name: "Dimsum Goreng Keju Lumer",
    description: "Renyah di luar, keju lumer di dalam.",
    price: 17000,
    portionQty: 3,
    portionUnit: "buah",
    imageUrl: "/images/products/dimsum-goreng-keju-lumer.webp",
    isAvailable: true,
    sortOrder: 2,
  },
  {
    id: "fallback-kuah",
    slug: "dimsum-kuah-keju-creamy",
    productLineId: "line-dhedimsum",
    productLineName: "Dhedimsum",
    name: "Dimsum Kuah Keju Creamy",
    description: "Kuah keju yang gurih dan lembut.",
    price: 20000,
    portionQty: 4,
    portionUnit: "buah",
    imageUrl: "/images/products/dimsum-kuah-keju-creamy.webp",
    isAvailable: true,
    sortOrder: 3,
  },
];

export const FALLBACK_FAQS: PublicFaqItem[] = [
  {
    id: "faq-1",
    slug: "kapan-harus-memesan",
    category: "PESANAN",
    question: "Kapan harus memesan?",
    answer:
      "Pesan paling lambat satu hari sebelum pengambilan (H-1). Untuk pengambilan hari Sabtu, pesan paling lambat hari Jumat.",
    sortOrder: 1,
    isFeatured: true,
  },
  {
    id: "faq-2",
    slug: "pesan-beberapa-varian",
    category: "PESANAN",
    question: "Bisa pesan beberapa varian sekaligus?",
    answer:
      "Bisa. Pilih varian yang kamu mau di halaman Produk, lalu buka Lihat Pesanan. Atur jumlah porsi setiap varian di keranjang. Kamu bisa menambah produk lain sebelum melanjutkan pesanan.",
    sortOrder: 2,
    isFeatured: true,
  },
  {
    id: "faq-3",
    slug: "kapan-pesanan-dikonfirmasi",
    category: "PESANAN",
    question: "Kapan pesanan saya dikonfirmasi?",
    answer:
      "Setelah meninjau pesanan, pilih Lanjut ke WhatsApp dan tekan Kirim di WhatsApp. Tunggu balasan tim YoungYummi untuk memastikan ketersediaan produk dan jadwal pengambilan.",
    sortOrder: 3,
    isFeatured: false,
  },
  {
    id: "faq-4",
    slug: "isi-satu-porsi-dhedimsum",
    category: "PRODUK",
    question: "Berapa isi satu porsi Dhedimsum?",
    answer:
      "Dimsum Kukus dan Dimsum Kuah Keju Creamy masing-masing berisi 4 buah per porsi. Dimsum Goreng Keju Lumer berisi 3 buah per porsi.",
    sortOrder: 4,
    isFeatured: false,
  },
  {
    id: "faq-5",
    slug: "lihat-sertifikat-halal",
    category: "PRODUK",
    question: "Di mana saya bisa melihat sertifikat halal?",
    answer:
      "Buka halaman Produk, lalu pilih Lihat sertifikat di bagian Sertifikat Halal. Kamu bisa melihat sertifikat Dhedimsum dan daftar produk yang tercantum di lampirannya.",
    sortOrder: 5,
    isFeatured: false,
  },
  {
    id: "faq-6",
    slug: "lokasi-pengambilan-pesanan",
    category: "PENGIRIMAN",
    question: "Di mana pesanan diambil?",
    answer:
      "Titik pengambilan berada di Bojongsoang, Kabupaten Bandung. Konfirmasikan waktu dan titik jemput dengan tim YoungYummi melalui WhatsApp sebelum memesan kurir.",
    sortOrder: 6,
    isFeatured: true,
  },
  {
    id: "faq-7",
    slug: "siapa-memesan-kurir",
    category: "PENGIRIMAN",
    question: "Siapa yang memesan kurir?",
    answer:
      "Kamu bisa memesan kurir online pilihanmu setelah tim YoungYummi mengonfirmasi pesanan, jadwal, dan titik jemput.",
    sortOrder: 7,
    isFeatured: true,
  },
  {
    id: "faq-8",
    slug: "siapa-menanggung-ongkir",
    category: "PENGIRIMAN",
    question: "Siapa yang menanggung ongkir?",
    answer:
      "Biaya pengiriman ditanggung pembeli. Subtotal di keranjang hanya mencakup harga produk. Ikuti tarif yang tertera di aplikasi kurir pilihanmu.",
    sortOrder: 8,
    isFeatured: false,
  },
];

export const SAMPLE_TESTIMONIALS: PublicTestimonial[] = [
  {
    id: "sample-t-kukus",
    customerName: "Contoh testimoni",
    productId: null,
    productName: "Dimsum Kukus",
    productImage: "/images/products/dimsum-kukus.webp",
    rating: 5,
    quote:
      "Dimsumnya lembut. Begitu kotaknya dibuka, langsung jadi rebutan di rumah.",
    isSample: true,
    createdAt: new Date(0).toISOString(),
  },
  {
    id: "sample-t-goreng",
    customerName: "Contoh testimoni",
    productId: null,
    productName: "Dimsum Goreng Keju Lumer",
    productImage: "/images/products/dimsum-goreng-keju-lumer.webp",
    rating: 5,
    quote:
      "Bagian luarnya renyah, pas digigit kejunya masih lumer. Ini favoritku!",
    isSample: true,
    createdAt: new Date(0).toISOString(),
  },
  {
    id: "sample-t-kuah",
    customerName: "Contoh testimoni",
    productId: null,
    productName: "Dimsum Kuah Keju Creamy",
    productImage: "/images/products/dimsum-kuah-keju-creamy.webp",
    rating: 5,
    quote:
      "Kuah kejunya gurih. Aku suka celupin dimsumnya sampai kuahnya habis.",
    isSample: true,
    createdAt: new Date(0).toISOString(),
  },
];

export const getPublicProductLines = cache(
  async (): Promise<PublicProductLine[]> => {
    try {
      const rows = await prisma.productLine.findMany({
        where: {
          isVisible: true,
          products: { some: { isVisible: true } },
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      if (rows.length === 0) return FALLBACK_PRODUCT_LINES;
      return rows.map((line) => ({
        id: line.id,
        slug: line.slug,
        name: line.name,
        description: line.description,
        logoUrl: resolveMediaUrl(line.logoUrl),
        sortOrder: line.sortOrder,
      }));
    } catch {
      return FALLBACK_PRODUCT_LINES;
    }
  }
);

export const getPublicProducts = cache(async (): Promise<PublicProduct[]> => {
  try {
    const rows = await prisma.product.findMany({
      where: {
        isVisible: true,
        productLine: { isVisible: true },
      },
      orderBy: [
        { productLine: { sortOrder: "asc" } },
        { sortOrder: "asc" },
        { createdAt: "asc" },
      ],
      include: {
        productLine: {
          select: { id: true, name: true },
        },
      },
    });
    if (rows.length === 0) return FALLBACK_PRODUCTS;
    return rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      productLineId: p.productLineId,
      productLineName: p.productLine.name,
      name: p.name,
      description: p.description,
      price: p.price,
      portionQty: p.portionQty,
      portionUnit: p.portionUnit,
      imageUrl: resolveMediaUrl(p.imageUrl),
      isAvailable: p.isAvailable,
      sortOrder: p.sortOrder,
    }));
  } catch {
    return FALLBACK_PRODUCTS;
  }
});

export const getStoreSetting = cache(async (): Promise<PublicStoreSetting> => {
  try {
    const row = await prisma.storeSetting.findUnique({
      where: { id: "default" },
    });
    if (!row) return DEFAULT_STORE_SETTING;
    return {
      whatsappNumber: row.whatsappNumber,
      whatsappE164: row.whatsappE164,
      instagramHandle: row.instagramHandle,
      instagramUrl: row.instagramUrl,
      areaLabel: row.areaLabel,
      fullAddress: row.fullAddress,
      googleMapsUrl: row.googleMapsUrl,
      operationalHours: row.operationalHours,
      operationalOpen: row.operationalOpen,
      operationalClose: row.operationalClose,
      preOrderRule: row.preOrderRule,
      minPreOrderDays: row.minPreOrderDays,
      isAcceptingPreOrder: row.isAcceptingPreOrder,
      shippingNote: row.shippingNote,
    };
  } catch {
    return DEFAULT_STORE_SETTING;
  }
});

export const getFaqItems = cache(async (): Promise<PublicFaqItem[]> => {
  try {
    const rows = await prisma.faqItem.findMany({
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) return FALLBACK_FAQS;
    return rows.map((f) => ({
      id: f.id,
      slug: f.slug,
      category: f.category,
      question: f.question,
      answer: f.answer,
      sortOrder: f.sortOrder,
      isFeatured: f.isFeatured,
    }));
  } catch {
    return FALLBACK_FAQS;
  }
});

export const getApprovedTestimonials = cache(
  async (): Promise<PublicTestimonial[]> => {
    try {
      const rows = await prisma.testimonial.findMany({
        where: { status: "APPROVED" },
        orderBy: [{ isSample: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      });
      if (rows.length === 0) return SAMPLE_TESTIMONIALS;
      return rows.map((t) => ({
        id: t.id,
        customerName: t.customerName,
        productId: t.productId,
        productName: t.productName,
        productImage: resolveMediaUrl(t.productImage),
        rating: t.rating,
        quote: t.quote,
        isSample: t.isSample,
        createdAt: t.createdAt.toISOString(),
      }));
    } catch {
      return SAMPLE_TESTIMONIALS;
    }
  }
);
