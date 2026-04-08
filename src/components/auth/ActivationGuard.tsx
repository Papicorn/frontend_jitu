"use client";

// ActivationGuard sekarang tidak lagi me-redirect ke /activation 
// karena sistem aktivasi perangkat sudah berpindah langsung di alur Login.
export default function ActivationGuard({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
