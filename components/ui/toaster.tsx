"use client";

import { Toaster as Sonner, toast } from "sonner";

/** Short confirmations such as "Job accepted" (DESIGN.md section 5). */
export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        className: "!rounded-md !border !border-line !bg-surface !text-ink !shadow-lg !font-sans",
      }}
    />
  );
}

export { toast };
