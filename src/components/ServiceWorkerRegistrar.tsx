"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    const buildId = process.env.NEXT_PUBLIC_BUILD_ID;
    if (process.env.NODE_ENV === "production" && buildId && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register(`/sw.js?v=${buildId}`);
    }
  }, []);

  return null;
}
