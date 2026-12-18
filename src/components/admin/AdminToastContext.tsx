"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, RotateCw, X } from "lucide-react";

export interface AdminToastMessage {
  id: string;
  variant: "success" | "error";
  title: string;
  description?: string;
  onRetry?: () => void;
}

interface AdminToastContextValue {
  showSuccess: (title: string, description?: string) => void;
  showError: (
    title: string,
    description?: string,
    onRetry?: () => void
  ) => void;
  dismissToast: (id: string) => void;
}

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

export function AdminToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<AdminToastMessage[]>([]);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const popoverRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<AdminToastMessage, "id">) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);

      const textOnly = [toast.title, toast.description]
        .filter(Boolean)
        .join(". ");
      const announcement = toast.onRetry
        ? `${textOnly}. Aksi tersedia.`
        : textOnly;

      // Progressive ariaNotify() with polite live-region fallback
      const docWithNotify = document as Document & {
        ariaNotify?: (msg: string) => void;
      };
      if (typeof docWithNotify.ariaNotify === "function") {
        docWithNotify.ariaNotify(announcement);
      } else {
        setLiveAnnouncement("");
        setTimeout(() => setLiveAnnouncement(announcement), 40);
      }

      // Auto-dismiss success toasts after 4.5s unless focused; keep error toasts persistent
      if (toast.variant === "success") {
        const timer = setTimeout(() => {
          const el = popoverRef.current;
          if (el && el.contains(document.activeElement)) return;
          dismissToast(id);
        }, 4500);
        timersRef.current.set(id, timer);
      }
    },
    [dismissToast]
  );

  const showSuccess = useCallback(
    (title: string, description?: string) => {
      pushToast({ variant: "success", title, description });
    },
    [pushToast]
  );

  const showError = useCallback(
    (title: string, description?: string, onRetry?: () => void) => {
      pushToast({
        variant: "error",
        title,
        description: description || "Isian Anda tetap tersedia.",
        onRetry,
      });
    },
    [pushToast]
  );

  // Sync Top Layer manual popover state
  useEffect(() => {
    const el = popoverRef.current as
      | (HTMLDivElement & {
          showPopover?: () => void;
          hidePopover?: () => void;
        })
      | null;
    if (!el) return;

    const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
    if (!supportsPopover) return;

    try {
      if (toasts.length > 0 && !el.matches(":popover-open")) {
        el.showPopover?.();
      } else if (toasts.length === 0 && el.matches(":popover-open")) {
        el.hidePopover?.();
      }
    } catch {
      // Ignore if already in desired state
    }
  }, [toasts.length]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  return (
    <AdminToastContext.Provider
      value={{ showSuccess, showError, dismissToast }}
    >
      {children}

      {/* Screen-reader fallback live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Persistent manual popover container (D13 Error / D14 Success) */}
      <div
        ref={popoverRef}
        {...({ popover: "manual" } as Record<string, string>)}
        role="region"
        aria-label="Notifikasi"
        className={`yy-admin-toast-popover ${
          toasts.length === 0 ? "hidden" : "flex flex-col gap-3"
        }`}
      >
        {toasts.map((t) => {
          const isSuccess = t.variant === "success";
          return (
            <div
              key={t.id}
              className={`relative overflow-hidden rounded-2xl bg-white border border-[#EFE2D6] shadow-[0_12px_32px_rgba(52,26,12,0.14)] pl-5 pr-4 py-4 min-w-[300px] sm:min-w-[340px] flex items-start gap-3.5 ${
                isSuccess
                  ? "border-l-[5px] border-l-[#65A30D]"
                  : "border-l-[5px] border-l-[#F04438]"
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess ? (
                  <span className="w-7 h-7 rounded-full bg-[#65A30D] text-white flex items-center justify-center">
                    <CheckCircle2 className="w-4.5 h-4.5" strokeWidth={2.5} />
                  </span>
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#F04438] text-white flex items-center justify-center">
                    <AlertCircle className="w-4.5 h-4.5" strokeWidth={2.5} />
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-extrabold text-[#4A1D09] leading-snug">
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-[13.5px] text-[#6E4530] leading-snug">
                    {t.description}
                  </p>
                )}
                {t.onRetry && (
                  <button
                    type="button"
                    onClick={() => {
                      dismissToast(t.id);
                      t.onRetry?.();
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#DD303B] underline underline-offset-4 hover:text-[#B91C1C] cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Coba lagi</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Tutup notifikasi"
                className="p-1 text-[#7A4F38] hover:text-[#4A1D09] rounded-lg hover:bg-[#FFF5EB] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </AdminToastContext.Provider>
  );
}

export function useAdminToast() {
  const ctx = useContext(AdminToastContext);
  if (!ctx) {
    throw new Error("useAdminToast must be used within AdminToastProvider");
  }
  return ctx;
}
