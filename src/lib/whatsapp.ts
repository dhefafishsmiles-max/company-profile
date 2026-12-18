export interface CheckoutCartLine {
  productId: string;
  name: string;
  price: number;
  portionQty: number;
  portionUnit: string;
  quantity: number;
}

export interface CheckoutOrderDetails {
  customerName: string;
  customerAddress: string;
  addressLandmark: string;
  pickupDate: string; // YYYY-MM-DD
  pickupTime: string; // e.g. "14.00 WIB"
  notes: string;
}

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return "-";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortIndonesianDate(isoDate: string): string {
  if (!isoDate) return "-";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getMinPickupIsoDate(minDays = 1): string {
  const safeDays = Number.isFinite(minDays) && minDays >= 0 ? Math.floor(minDays) : 1;
  const d = new Date();
  d.setDate(d.getDate() + safeDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getTomorrowIsoDate(): string {
  return getMinPickupIsoDate(1);
}

export function buildCheckoutWhatsAppUrl(
  whatsappE164: string,
  items: CheckoutCartLine[],
  details: CheckoutOrderDetails
): string {
  const totalPortions = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const formattedDate = formatIndonesianDate(details.pickupDate);

  const productLines = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name}\n   ${item.quantity} porsi x ${formatRupiah(item.price)} = ${formatRupiah(item.price * item.quantity)}`
    )
    .join("\n");

  const landmarkLine = details.addressLandmark.trim()
    ? `\nPatokan: ${details.addressLandmark.trim()}`
    : "";

  const noteLine = details.notes.trim()
    ? `\nCatatan: ${details.notes.trim()}\n`
    : "\n";

  const message =
    `Halo YoungYummi! Saya ingin melakukan pre-order.\n\n` +
    `*Detail pemesan & alamat*\n` +
    `Nama pemesan: ${details.customerName.trim()}\n` +
    `Jadwal: ${formattedDate}, pukul ${details.pickupTime}\n` +
    `Alamat: ${details.customerAddress.trim()}${landmarkLine}\n\n` +
    `*Produk pilihan*\n` +
    `${productLines}\n\n` +
    `*Subtotal ${totalPortions} porsi: ${formatRupiah(subtotal)}*\n` +
    `Belum termasuk ongkos kirim.` +
    `${noteLine}\n` +
    `Mohon konfirmasi ketersediaan produk, jadwal pengambilan, dan cara pembayarannya. Saya akan memesan kurir setelah mendapat konfirmasi. Terima kasih!`;

  return `https://wa.me/${whatsappE164}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(
  whatsappE164: string,
  text = "Halo YoungYummi! Saya ingin bertanya tentang produk dan pemesanan."
): string {
  return `https://wa.me/${whatsappE164}?text=${encodeURIComponent(text)}`;
}

export function buildPartnershipWhatsAppUrl(whatsappE164: string): string {
  const text =
    "Halo YoungYummi! Saya tertarik untuk berdiskusi mengenai peluang kerja sama / kemitraan dengan YoungYummi.";
  return `https://wa.me/${whatsappE164}?text=${encodeURIComponent(text)}`;
}

export function buildLocationWhatsAppUrl(whatsappE164: string): string {
  const text =
    "Halo YoungYummi! Mohon informasi titik lokasi pengambilan pesanan di Bojongsoang.";
  return `https://wa.me/${whatsappE164}?text=${encodeURIComponent(text)}`;
}
