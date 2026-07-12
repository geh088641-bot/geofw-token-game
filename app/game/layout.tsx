import type { ReactNode } from "react";
import { GameChromeGuard } from "@/components/game/GameChromeGuard";
import "./game.css";

export default function GameLayout({ children }: { children: ReactNode }) {
  return <GameChromeGuard>{children}</GameChromeGuard>;
}
