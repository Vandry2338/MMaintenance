"use client";

import { ReducedMotionProvider } from "@/lib/iw/motion";
import type { ReactNode } from "react";

export function IwProviders({ children }: { children: ReactNode }): ReactNode {
  return <ReducedMotionProvider>{children}</ReducedMotionProvider>;
}
