import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, GitFork, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Game Credits",
  description: "Open-source credits and license information for the GTT World Builder.",
};

export default function GameAboutPage() {
  return (
    <main className="game-subpage">
      <header className="game-subpage-header">
        <Link href="/game" className="game-icon-link" aria-label="Back to world builder">
          <ArrowLeft aria-hidden="true" />
        </Link>
        <div>
          <p className="game-kicker">Open source</p>
          <h1>致谢与许可证</h1>
        </div>
        <ShieldCheck aria-hidden="true" />
      </header>

      <section className="about-license-grid">
        <article className="game-glass-panel">
          <GitFork aria-hidden="true" />
          <p className="game-kicker">Design inspiration</p>
          <h2>Tiny World Builder</h2>
          <p>
            本游戏的低多边形世界编辑理念参考 Tiny World Builder。本站实现为独立编写，
            未复制其源码、模型、贴图、声音或截图。
          </p>
          <p>
            Tiny World Builder 由 Jason Kneen 及其贡献者维护，采用
            AGPL-3.0-only 许可证。
          </p>
          <a
            href="https://github.com/jasonkneen/tiny-world-builder"
            target="_blank"
            rel="noreferrer"
          >
            查看原项目 <ExternalLink aria-hidden="true" />
          </a>
          <a
            href="https://github.com/jasonkneen/tiny-world-builder/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
          >
            查看 AGPL-3.0 许可证 <ExternalLink aria-hidden="true" />
          </a>
        </article>

        <article className="game-glass-panel">
          <p className="game-kicker">3D runtime</p>
          <h2>Three.js</h2>
          <p>
            3D 场景由 Three.js r185 驱动。建筑、树木、道路和装饰均由本站代码使用基础几何体生成。
          </p>
          <a href="https://threejs.org/" target="_blank" rel="noreferrer">
            Three.js 官方网站 <ExternalLink aria-hidden="true" />
          </a>
          <a
            href="https://github.com/mrdoob/three.js/blob/dev/LICENSE"
            target="_blank"
            rel="noreferrer"
          >
            查看 MIT 许可证 <ExternalLink aria-hidden="true" />
          </a>
        </article>
      </section>
    </main>
  );
}
