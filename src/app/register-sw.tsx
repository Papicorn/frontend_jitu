"use client";
import { useEffect } from "react";

export default function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV === "development") {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        let hasUnregistered = false;
        const unregisterPromises = registrations.map((registration) => {
          return registration.unregister().then((success) => {
            if (success) {
              console.log("Dev Service Worker unregistered:", registration.scope);
              hasUnregistered = true;
            }
          });
        });

        Promise.all(unregisterPromises).then(() => {
          if (hasUnregistered) {
            caches.keys().then((keys) => {
              return Promise.all(keys.map((key) => caches.delete(key)));
            }).then(() => {
              console.log("Caches cleared. Reloading page...");
              window.location.reload();
            });
          }
        });
      });
      return;
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("Service Worker registered:", reg.scope))
      .catch((err) => console.error("Service Worker registration failed:", err));
  }, []);

  return null;
}
