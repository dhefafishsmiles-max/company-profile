"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useCart } from "./CartContext";

const LazyCheckoutDrawer = dynamic(
  () => import("./CheckoutDrawer").then((mod) => mod.CheckoutDrawer),
  { ssr: false }
);

const LazyHalalCertificateModal = dynamic(
  () =>
    import("./HalalCertificateModal").then((mod) => mod.HalalCertificateModal),
  { ssr: false }
);

/**
 * Component-level code splitting: CheckoutDrawer and HalalCertificateModal
 * are only downloaded and mounted once the user interacts with them.
 */
export function PublicOverlaysClient() {
  const { isDrawerOpen, isHalalModalOpen } = useCart();
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [hasOpenedHalal, setHasOpenedHalal] = useState(false);

  useEffect(() => {
    if (isDrawerOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasOpenedDrawer(true);
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    if (isHalalModalOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasOpenedHalal(true);
    }
  }, [isHalalModalOpen]);

  return (
    <>
      {(hasOpenedDrawer || isDrawerOpen) && <LazyCheckoutDrawer />}
      {(hasOpenedHalal || isHalalModalOpen) && <LazyHalalCertificateModal />}
    </>
  );
}
