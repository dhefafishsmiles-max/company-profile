import React from "react";
import {
  getPublicProductLines,
  getPublicProducts,
  getStoreSetting,
} from "@/lib/data";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";
import { PublicOverlaysClient } from "@/components/PublicOverlaysClient";

export const revalidate = 60;

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [productLines, products, store] = await Promise.all([
    getPublicProductLines(),
    getPublicProducts(),
    getStoreSetting(),
  ]);

  return (
    <CartProvider productLines={productLines} products={products} store={store}>
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <PublicOverlaysClient />
    </CartProvider>
  );
}
