import React from "react";
import { getPublicProducts, getStoreSetting } from "@/lib/data";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";
import { CheckoutDrawer } from "@/components/CheckoutDrawer";
import { HalalCertificateModal } from "@/components/HalalCertificateModal";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [products, store] = await Promise.all([
    getPublicProducts(),
    getStoreSetting(),
  ]);

  return (
    <CartProvider products={products} store={store}>
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <CheckoutDrawer />
      <HalalCertificateModal />
    </CartProvider>
  );
}
