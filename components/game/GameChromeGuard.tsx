"use client";

import { useEffect, type ReactNode } from "react";

export function GameChromeGuard({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.body.classList.add("game-route-active");
    return () => document.body.classList.remove("game-route-active");
  }, []);

  return children;
}
