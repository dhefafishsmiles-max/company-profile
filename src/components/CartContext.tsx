"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type {
  PublicProduct,
  PublicProductLine,
  PublicStoreSetting,
} from "@/lib/data";

export type CheckoutStep = "cart" | "details" | "review" | "whatsapp";

export interface CartEntry {
  productId: string;
  quantity: number;
}

interface CartContextValue {
  productLines: PublicProductLine[];
  products: PublicProduct[];
  store: PublicStoreSetting;
  entries: CartEntry[];
  totalVariants: number;
  totalPortions: number;
  subtotal: number;
  isSelected: (productId: string) => boolean;
  getQuantity: (productId: string) => number;
  toggleProduct: (productId: string) => void;
  addProduct: (productId: string) => void;
  setQuantity: (productId: string, qty: number) => void;
  removeProduct: (productId: string) => void;
  clearCart: () => void;
  isDrawerOpen: boolean;
  drawerStep: CheckoutStep;
  openDrawer: (step?: CheckoutStep) => void;
  closeDrawer: () => void;
  setDrawerStep: (step: CheckoutStep) => void;
  isHalalModalOpen: boolean;
  openHalalModal: () => void;
  closeHalalModal: () => void;
  trackEvent: (
    type: "PAGE_VIEW" | "MENU_VIEW" | "PRODUCT_SELECT" | "WHATSAPP_CHECKOUT",
    productId?: string,
    path?: string
  ) => void;
}

const STORAGE_KEY = "youngyummi_cart_v2";
const SESSION_KEY = "youngyummi_session_v2";

const CartContext = createContext<CartContextValue | null>(null);

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = window.sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `yy_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function CartProvider({
  productLines,
  products,
  store,
  children,
}: {
  productLines: PublicProductLine[];
  products: PublicProduct[];
  store: PublicStoreSetting;
  children: React.ReactNode;
}) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<CheckoutStep>("cart");
  const [isHalalModalOpen, setIsHalalModalOpen] = useState(false);
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartEntry[];
        if (Array.isArray(parsed)) {
          const validIds = new Set(
            products.filter((p) => p.isAvailable).map((p) => p.id)
          );
          const validEntries = parsed.filter(
            (e) =>
              e &&
              typeof e.productId === "string" &&
              validIds.has(e.productId) &&
              Number.isInteger(e.quantity) &&
              e.quantity > 0
          );
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setEntries(validEntries);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [products]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors
    }
  }, [entries, hydrated]);

  const trackEvent = useCallback(
    (
      type: "PAGE_VIEW" | "MENU_VIEW" | "PRODUCT_SELECT" | "WHATSAPP_CHECKOUT",
      productId?: string,
      path?: string
    ) => {
      const sessionId = getOrCreateSessionId();
      fetch("/api/public/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          productId,
          path: path ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
          sessionId,
        }),
        keepalive: true,
      }).catch(() => {});
    },
    []
  );

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    trackEvent("PAGE_VIEW", undefined, pathname);
  }, [pathname, trackEvent]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const isSelected = useCallback(
    (productId: string) => entries.some((e) => e.productId === productId),
    [entries]
  );

  const getQuantity = useCallback(
    (productId: string) =>
      entries.find((e) => e.productId === productId)?.quantity ?? 0,
    [entries]
  );

  const addProduct = useCallback(
    (productId: string) => {
      const target = productMap.get(productId);
      if (!target || !target.isAvailable) return;
      setEntries((prev) => {
        const existing = prev.find((e) => e.productId === productId);
        if (existing) {
          return prev.map((e) =>
            e.productId === productId ? { ...e, quantity: e.quantity + 1 } : e
          );
        }
        return [...prev, { productId, quantity: 1 }];
      });
      trackEvent("PRODUCT_SELECT", productId);
    },
    [productMap, trackEvent]
  );

  const toggleProduct = useCallback(
    (productId: string) => {
      setEntries((prev) => {
        const exists = prev.some((e) => e.productId === productId);
        if (exists) {
          return prev.filter((e) => e.productId !== productId);
        }
        const target = productMap.get(productId);
        if (!target || !target.isAvailable) return prev;
        trackEvent("PRODUCT_SELECT", productId);
        return [...prev, { productId, quantity: 1 }];
      });
    },
    [productMap, trackEvent]
  );

  const setQuantity = useCallback((productId: string, qty: number) => {
    setEntries((prev) => {
      if (qty <= 0) return prev.filter((e) => e.productId !== productId);
      const exists = prev.some((e) => e.productId === productId);
      if (!exists) return [...prev, { productId, quantity: qty }];
      return prev.map((e) =>
        e.productId === productId ? { ...e, quantity: qty } : e
      );
    });
  }, []);

  const removeProduct = useCallback((productId: string) => {
    setEntries((prev) => prev.filter((e) => e.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  const openDrawer = useCallback((step: CheckoutStep = "cart") => {
    setDrawerStep(step);
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const openHalalModal = useCallback(() => setIsHalalModalOpen(true), []);
  const closeHalalModal = useCallback(() => setIsHalalModalOpen(false), []);

  const totalVariants = entries.length;
  const totalPortions = useMemo(
    () => entries.reduce((sum, e) => sum + e.quantity, 0),
    [entries]
  );
  const subtotal = useMemo(
    () =>
      entries.reduce((sum, e) => {
        const p = productMap.get(e.productId);
        return sum + (p ? p.price * e.quantity : 0);
      }, 0),
    [entries, productMap]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      productLines,
      products,
      store,
      entries,
      totalVariants,
      totalPortions,
      subtotal,
      isSelected,
      getQuantity,
      toggleProduct,
      addProduct,
      setQuantity,
      removeProduct,
      clearCart,
      isDrawerOpen,
      drawerStep,
      openDrawer,
      closeDrawer,
      setDrawerStep,
      isHalalModalOpen,
      openHalalModal,
      closeHalalModal,
      trackEvent,
    }),
    [
      productLines,
      products,
      store,
      entries,
      totalVariants,
      totalPortions,
      subtotal,
      isSelected,
      getQuantity,
      toggleProduct,
      addProduct,
      setQuantity,
      removeProduct,
      clearCart,
      isDrawerOpen,
      drawerStep,
      openDrawer,
      closeDrawer,
      isHalalModalOpen,
      openHalalModal,
      closeHalalModal,
      trackEvent,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
