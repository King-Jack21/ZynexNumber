"use client";

import { Toaster as Sonner } from "sonner";

/**
 * Toast bergaya balon ucapan manga: border tebal, shadow keras, warna kuning.
 * Semua pesan error ditampilkan lewat komponen ini.
 */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      gap={10}
      toastOptions={{
        style: {
          border: "3px solid #000000",
          borderRadius: "14px",
          background: "#FFF8E7",
          color: "#000000",
          boxShadow: "6px 6px 0 #000000",
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
        },
      }}
    />
  );
}
