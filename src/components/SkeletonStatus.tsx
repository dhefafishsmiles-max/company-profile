"use client";

import React, { useEffect, useState } from "react";

/**
 * Announces loading state via a pre-mounted polite live region.
 * Text is injected after mount so screen readers always detect the mutation.
 */
export function SkeletonStatus({ message }: { message: string }) {
  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnounced(message);
    }, 100);
    return () => {
      clearTimeout(timer);
      setAnnounced("");
    };
  }, [message]);

  return (
    <p className="sr-only" role="status" aria-live="polite">
      {announced}
    </p>
  );
}
