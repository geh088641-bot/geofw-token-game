"use client";

import Link from "next/link";
import { ArrowLeft, LockKeyhole, Trophy, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import {
  createInitialProgress,
  loadProgress,
  TASK_REWARDS,
} from "@/lib/game/progress";
import { ENABLE_ONCHAIN_REWARDS } from "@/lib/game/rewards";
import type { PlayerProgress } from "@/lib/game/types";

const tasks = [
  { id: "first-entry", label: "首次进入 / First visit", points: TASK_REWARDS["first-entry"] },
  {
    id: "first-building",
    label: "放置第一栋建筑 / First building",
    points: TASK_REWARDS["first-building"],
  },
  {
    id: "tutorial-builder",
    label: "完成新手建造 / Builder tutorial",
    points: TASK_REWARDS["tutorial-builder"],
  },
  {
    id: "first-world-save",
    label: "保存第一个世界 / First save",
    points: TASK_REWARDS["first-world-save"],
  },
];

export function RewardsCenter() {
  const [progress, setProgress] = useState<PlayerProgress>(createInitialProgress);

  useEffect(() => {
    setProgress(loadProgress(window.localStorage));
  }, []);

  return (
    <main className="game-subpage">
      <header className="game-subpage-header">
        <Link href="/game" className="game-icon-link" aria-label="Back to world builder">
          <ArrowLeft aria-hidden="true" />
        </Link>
        <div>
          <p className="game-kicker">Rewards center</p>
          <h1>奖励中心</h1>
        </div>
        <img src="/gtt-logo.svg" alt="GTT" />
      </header>

      <section className="rewards-overview" aria-label="Player reward overview">
        <div>
          <Trophy aria-hidden="true" />
          <span>当前积分 / Points</span>
          <strong>{progress.points}</strong>
        </div>
        <div>
          <span>玩家等级 / Level</span>
          <strong>LV {progress.level}</strong>
        </div>
        <div>
          <span>已完成任务 / Completed</span>
          <strong>{tasks.filter((task) => progress.completedTasks.includes(task.id)).length}</strong>
        </div>
      </section>

      <section className="rewards-grid">
        <div className="game-glass-panel">
          <div className="panel-heading">
            <div>
              <p className="game-kicker">Missions</p>
              <h2>任务记录</h2>
            </div>
          </div>
          <div className="reward-task-list">
            {tasks.map((task) => {
              const complete = progress.completedTasks.includes(task.id);
              return (
                <div className="reward-task" key={task.id}>
                  <span className={complete ? "task-state is-complete" : "task-state"}>
                    {complete ? "完成" : "进行中"}
                  </span>
                  <p>{task.label}</p>
                  <strong>+{task.points}</strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="game-glass-panel onchain-panel">
          <LockKeyhole aria-hidden="true" />
          <p className="game-kicker">On-chain rewards</p>
          <h2>链上奖励尚未开放</h2>
          <p>
            链上代币奖励功能即将开放。当前游戏积分暂不可交易、提现或兑换。
          </p>
          <button type="button" disabled={!ENABLE_ONCHAIN_REWARDS}>
            <Wallet aria-hidden="true" />
            连接钱包并领取
          </button>
          <small>所有未来领取都必须由后端验证任务，不以本地存档为依据。</small>
        </div>
      </section>
    </main>
  );
}
