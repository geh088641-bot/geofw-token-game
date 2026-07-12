import type { Metadata } from "next";
import { RewardsCenter } from "@/components/game/RewardsCenter";

export const metadata: Metadata = {
  title: "Game Rewards",
  description: "Local points, missions, and future GTT reward status.",
};

export default function RewardsPage() {
  return <RewardsCenter />;
}
