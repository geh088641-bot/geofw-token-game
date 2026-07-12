import type { Metadata } from "next";
import { GameShell } from "@/components/game/GameShell";

export const metadata: Metadata = {
  title: "World Builder",
  description:
    "Build, save, and share a procedural 3D world while earning local GTT game points.",
};

export default function GamePage() {
  return <GameShell />;
}
