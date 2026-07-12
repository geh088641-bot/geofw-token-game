"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  CircleGauge,
  Download,
  Flower2,
  FolderOpen,
  Gamepad2,
  House,
  Info,
  Leaf,
  Menu,
  MousePointer2,
  Mountain,
  Pencil,
  Plus,
  RefreshCw,
  RotateCw,
  Route,
  Save,
  Share2,
  Sparkles,
  Trash2,
  TreePine,
  Trophy,
  Upload,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  applyEntryRewards,
  createInitialProgress,
  loadProgress,
  recordPlacement,
  recordWorldSave,
  saveProgress,
} from "@/lib/game/progress";
import { LocalStorageAdapter, MAX_WORLD_SLOTS } from "@/lib/game/storage";
import type {
  GameTool,
  PlayerProgress,
  TerrainType,
  WorldData,
  WorldObjectType,
  WorldSummary,
} from "@/lib/game/types";
import {
  createWorld,
  parseWorldData,
  sanitizeWorldName,
  updateCell,
} from "@/lib/game/world";
import {
  WorldCanvas,
  type SelectedCell,
  type WorldCanvasHandle,
} from "./WorldCanvas";

type ToolDefinition = {
  id: GameTool;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
};

const tools: ToolDefinition[] = [
  { id: "select", label: "选择 / Select", shortLabel: "选择", icon: MousePointer2 },
  { id: "terrain", label: "地形 / Terrain", shortLabel: "地形", icon: Mountain },
  { id: "building", label: "建筑 / Building", shortLabel: "建筑", icon: Building2 },
  { id: "road", label: "道路 / Road", shortLabel: "道路", icon: Route },
  { id: "tree", label: "树木 / Tree", shortLabel: "树木", icon: TreePine },
  { id: "decoration", label: "装饰 / Decor", shortLabel: "装饰", icon: Flower2 },
  { id: "delete", label: "删除 / Delete", shortLabel: "删除", icon: Trash2 },
  { id: "rotate", label: "旋转 / Rotate", shortLabel: "旋转", icon: RotateCw },
];

const terrains: { id: TerrainType; label: string; color: string }[] = [
  { id: "grass", label: "草地", color: "#4d7c5a" },
  { id: "dirt", label: "泥土", color: "#8a5d3b" },
  { id: "water", label: "水面", color: "#3e7c91" },
  { id: "stone", label: "岩石", color: "#747b83" },
  { id: "sand", label: "沙地", color: "#c6a86a" },
];

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function GameShell() {
  const [world, setWorld] = useState<WorldData>(() => createWorld("Genesis Island"));
  const [progress, setProgress] = useState<PlayerProgress>(createInitialProgress);
  const [summaries, setSummaries] = useState<WorldSummary[]>([]);
  const [activeTool, setActiveTool] = useState<GameTool>("select");
  const [activeTerrain, setActiveTerrain] = useState<TerrainType>("grass");
  const [selected, setSelected] = useState<SelectedCell>(null);
  const [status, setStatus] = useState("Ready · 点击格子开始建造");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const canvasRef = useRef<WorldCanvasHandle>(null);
  const adapterRef = useRef<LocalStorageAdapter | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const refreshSummaries = useCallback(async () => {
    const adapter = adapterRef.current;
    if (adapter) setSummaries(await adapter.listWorlds());
  }, []);

  useEffect(() => {
    const adapter = new LocalStorageAdapter(window.localStorage);
    adapterRef.current = adapter;
    const rewarded = applyEntryRewards(
      loadProgress(window.localStorage),
      localDateKey(),
    );
    saveProgress(window.localStorage, rewarded);
    setProgress(rewarded);
    setSimplified(
      window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    void adapter.listWorlds().then(setSummaries);
  }, []);

  const persistProgress = useCallback(
    (updater: (current: PlayerProgress) => PlayerProgress) => {
      setProgress((current) => {
        const next = updater(current);
        saveProgress(window.localStorage, next);
        return next;
      });
    },
    [],
  );

  const handleStatus = useCallback((message: string) => {
    setStatus(message);
  }, []);

  const handleCellSelect = useCallback(
    ({ x, z }: { x: number; z: number }) => {
      setSelected({ x, z });
      setWorld((current) => {
        const cell = current.cells[x][z];
        if (!cell) return current;

        if (activeTool === "select") {
          setStatus(`Selected · 格子 ${x + 1}, ${z + 1}`);
          return current;
        }
        if (activeTool === "terrain") {
          setStatus(`Terrain · 已设置为 ${activeTerrain}`);
          return updateCell(current, x, z, { terrain: activeTerrain });
        }
        if (activeTool === "delete") {
          if (!cell.object) return current;
          setStatus("Deleted · 对象已删除");
          return updateCell(current, x, z, { object: null });
        }
        if (activeTool === "rotate") {
          if (!cell.object) return current;
          setStatus("Rotated · 对象已旋转 90°");
          return updateCell(current, x, z, {
            object: {
              ...cell.object,
              rotation: ((cell.object.rotation + 1) % 4) as 0 | 1 | 2 | 3,
            },
          });
        }

        const objectType = activeTool as WorldObjectType;
        if (cell.object?.type === objectType) return current;
        persistProgress((value) => recordPlacement(value, objectType));
        setStatus(`Placed · ${objectType} 已放置`);
        return updateCell(current, x, z, {
          object: { type: objectType, rotation: 0 },
        });
      });
    },
    [activeTerrain, activeTool, persistProgress],
  );

  const rotateSelected = useCallback(() => {
    if (!selected) {
      setStatus("请先选择一个对象 / Select an object first");
      return;
    }
    setWorld((current) => {
      const cell = current.cells[selected.x]?.[selected.z];
      if (!cell?.object) return current;
      return updateCell(current, selected.x, selected.z, {
        object: {
          ...cell.object,
          rotation: ((cell.object.rotation + 1) % 4) as 0 | 1 | 2 | 3,
        },
      });
    });
    setStatus("Rotated · 对象已旋转 90°");
  }, [selected]);

  const deleteSelected = useCallback(() => {
    if (!selected) {
      setStatus("请先选择一个对象 / Select an object first");
      return;
    }
    setWorld((current) =>
      updateCell(current, selected.x, selected.z, { object: null }),
    );
    setStatus("Deleted · 对象已删除");
  }, [selected]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, button")) return;
      if (event.key.toLowerCase() === "r") rotateSelected();
      if (event.key === "Delete" || event.key === "Backspace") deleteSelected();
      if (event.key === "Escape") setActiveTool("select");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, rotateSelected]);

  const newWorld = () => {
    if (!window.confirm("创建新世界？当前未保存的修改将丢失。")) return;
    setWorld(createWorld(`New World ${summaries.length + 1}`));
    setSelected(null);
    setStatus("New world · 新世界已创建");
  };

  const resetWorld = () => {
    if (!window.confirm("重置当前地图？此操作不会自动覆盖存档。")) return;
    const fresh = createWorld(world.name);
    setWorld({
      ...fresh,
      id: world.id,
      name: world.name,
      createdAt: world.createdAt,
      progressSnapshot: progress,
    });
    setSelected(null);
    setStatus("Reset · 地图已恢复为空白草地");
  };

  const saveWorld = async () => {
    const adapter = adapterRef.current;
    if (!adapter) return;
    try {
      const existing = (await adapter.listWorlds()).some((item) => item.id === world.id);
      const nextProgress = recordWorldSave(progress, !existing);
      const nextWorld = {
        ...world,
        name: sanitizeWorldName(world.name),
        updatedAt: new Date().toISOString(),
        progressSnapshot: nextProgress,
      };
      await adapter.saveWorld(nextWorld);
      saveProgress(window.localStorage, nextProgress);
      setWorld(nextWorld);
      setProgress(nextProgress);
      await refreshSummaries();
      setStatus("Saved locally · 已保存到当前浏览器");
    } catch (error) {
      setStatus(
        error instanceof Error && error.message === "WORLD_SLOT_LIMIT"
          ? "存档已满 · 请先删除一个世界（最多 3 个）"
          : "Save failed · 本地存档失败",
      );
    }
  };

  const loadWorldById = async (id: string) => {
    const loaded = await adapterRef.current?.loadWorld(id);
    if (!loaded) {
      setStatus("Load failed · 存档损坏或不存在");
      return;
    }
    setWorld(loaded);
    setSelected(null);
    setStatus(`Loaded · 已读取 ${loaded.name}`);
    setPanelOpen(false);
  };

  const renameWorldById = async (summary: WorldSummary) => {
    const name = window.prompt("新的世界名称（最多 32 字）", summary.name);
    if (name === null) return;
    await adapterRef.current?.renameWorld(summary.id, name);
    if (world.id === summary.id) {
      setWorld((current) => ({ ...current, name: sanitizeWorldName(name) }));
    }
    await refreshSummaries();
    setStatus("Renamed · 世界名称已更新");
  };

  const deleteWorldById = async (summary: WorldSummary) => {
    if (!window.confirm(`删除存档 “${summary.name}”？`)) return;
    await adapterRef.current?.deleteWorld(summary.id);
    await refreshSummaries();
    setStatus("Deleted save · 本地存档已删除");
  };

  const exportWorld = () => {
    const blob = new Blob([JSON.stringify(world, null, 2)], {
      type: "application/json",
    });
    downloadBlob(blob, `${sanitizeWorldName(world.name).replace(/\s+/g, "-")}.json`);
    setStatus("Exported · 世界 JSON 已下载");
  };

  const importWorld = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 1_000_000) {
      setStatus("Import blocked · 文件不能超过 1 MB");
      return;
    }
    try {
      const parsed = parseWorldData(JSON.parse(await file.text()));
      if (!parsed) throw new Error("INVALID_WORLD");
      setWorld({
        ...parsed,
        id: createWorld(parsed.name).id,
        name: sanitizeWorldName(parsed.name),
        updatedAt: new Date().toISOString(),
      });
      setSelected(null);
      setStatus("Imported safely · 世界已导入，尚未保存");
    } catch {
      setStatus("Import failed · JSON 结构不安全或不完整");
    }
  };

  const shareScreenshot = async () => {
    const blob = await canvasRef.current?.captureScreenshot();
    if (!blob) {
      setStatus("Screenshot failed · 无法读取画面");
      return;
    }
    const filename = `${sanitizeWorldName(world.name).replace(/\s+/g, "-")}.png`;
    const file = new File([blob], filename, { type: "image/png" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: world.name,
          text: "My GTT World Builder creation",
          files: [file],
        });
        setStatus("Shared · 截图已分享");
      } else {
        downloadBlob(blob, filename);
        setStatus("Screenshot saved · 截图已下载");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      downloadBlob(blob, filename);
      setStatus("Screenshot saved · 分享不可用，已改为下载");
    }
  };

  const completedTutorial = progress.completedTasks.includes("tutorial-builder");

  return (
    <main className="game-root">
      <WorldCanvas
        ref={canvasRef}
        world={world}
        selected={selected}
        simplified={simplified}
        onCellSelect={handleCellSelect}
        onStatus={handleStatus}
      />

      <header className="game-topbar">
        <Link href="/" className="game-brand" aria-label="Back to GTT website">
          <img src="/gtt-logo.svg" alt="" />
          <span>
            <strong>World Builder</strong>
            <small>GTT Tiny Worlds</small>
          </span>
        </Link>
        <nav aria-label="Game navigation">
          <button type="button" onClick={() => setPanelOpen(true)}>
            <Sparkles aria-hidden="true" /> Missions
          </button>
          <Link href="/game/rewards">
            <Trophy aria-hidden="true" /> Rewards
          </Link>
          <button type="button" disabled title="Wallet rewards are not enabled">
            <Wallet aria-hidden="true" /> Wallet
          </button>
          <Link href="/game/about">
            <Info aria-hidden="true" /> About
          </Link>
        </nav>
        <Link href="/" className="game-home-link">
          <ArrowLeft aria-hidden="true" />
          <span>返回官网</span>
        </Link>
      </header>

      <aside className={toolsOpen ? "game-tools is-open" : "game-tools"}>
        <button
          type="button"
          className="game-tools-toggle"
          onClick={() => setToolsOpen((value) => !value)}
          aria-expanded={toolsOpen}
        >
          {toolsOpen ? <ChevronDown /> : <ChevronUp />}
          <span>建造工具 / Tools</span>
        </button>
        <div className="game-tool-list">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                type="button"
                key={tool.id}
                className={activeTool === tool.id ? "is-active" : ""}
                onClick={() => {
                  setActiveTool(tool.id);
                  setToolsOpen(false);
                  if (tool.id === "rotate") rotateSelected();
                  if (tool.id === "delete") deleteSelected();
                }}
                title={tool.label}
              >
                <Icon aria-hidden="true" />
                <span>{tool.shortLabel}</span>
              </button>
            );
          })}
        </div>
        {activeTool === "terrain" && (
          <div className="terrain-swatches" aria-label="Terrain type">
            {terrains.map((terrain) => (
              <button
                key={terrain.id}
                type="button"
                className={activeTerrain === terrain.id ? "is-active" : ""}
                onClick={() => setActiveTerrain(terrain.id)}
                title={terrain.label}
              >
                <i style={{ backgroundColor: terrain.color }} />
                <span>{terrain.label}</span>
              </button>
            ))}
          </div>
        )}
      </aside>

      <button
        type="button"
        className="game-panel-toggle"
        onClick={() => setPanelOpen((value) => !value)}
        aria-label="Toggle player panel"
      >
        {panelOpen ? <X /> : <Menu />}
      </button>

      <aside className={panelOpen ? "game-player-panel is-open" : "game-player-panel"}>
        <div className="player-summary">
          <div>
            <small>PLAYER LEVEL</small>
            <strong>LV {progress.level}</strong>
          </div>
          <div>
            <small>GAME POINTS</small>
            <strong>{progress.points}</strong>
          </div>
        </div>

        <section className="mission-block">
          <div className="panel-heading">
            <div>
              <p className="game-kicker">Today&apos;s mission</p>
              <h2>新手建造任务</h2>
            </div>
            <span className={completedTutorial ? "mission-done" : ""}>
              {completedTutorial ? "完成" : "+50"}
            </span>
          </div>
          <p>放置建筑、树木和道路各 1 个。</p>
          <div className="mission-progress">
            <i className={progress.buildingsPlaced > 0 ? "is-done" : ""}>
              <House aria-hidden="true" />
            </i>
            <i className={progress.treesPlaced > 0 ? "is-done" : ""}>
              <Leaf aria-hidden="true" />
            </i>
            <i className={progress.roadsPlaced > 0 ? "is-done" : ""}>
              <Route aria-hidden="true" />
            </i>
          </div>
        </section>

        <section className="world-manager">
          <div className="panel-heading">
            <div>
              <p className="game-kicker">Current world</p>
              <h2>本地世界</h2>
            </div>
            <span>{summaries.length}/{MAX_WORLD_SLOTS}</span>
          </div>
          <label>
            <span>世界名称</span>
            <input
              value={world.name}
              maxLength={32}
              onChange={(event) =>
                setWorld((current) => ({
                  ...current,
                  name: sanitizeWorldName(event.target.value),
                }))
              }
            />
          </label>
          <div className="world-primary-actions">
            <button type="button" onClick={() => void saveWorld()}>
              <Save aria-hidden="true" /> 保存
            </button>
            <button type="button" onClick={newWorld} title="New world">
              <Plus aria-hidden="true" />
            </button>
            <button type="button" onClick={resetWorld} title="Reset map">
              <RefreshCw aria-hidden="true" />
            </button>
          </div>

          <div className="saved-worlds">
            {summaries.length === 0 ? (
              <p className="empty-worlds">还没有存档。第一次保存可获得 30 积分。</p>
            ) : (
              summaries.map((summary) => (
                <div key={summary.id} className="saved-world-row">
                  <button type="button" onClick={() => void loadWorldById(summary.id)}>
                    <FolderOpen aria-hidden="true" />
                    <span>{summary.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void renameWorldById(summary)}
                    aria-label={`Rename ${summary.name}`}
                  >
                    <Pencil aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteWorldById(summary)}
                    aria-label={`Delete ${summary.name}`}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="world-secondary-actions">
            <button type="button" onClick={exportWorld}>
              <Download aria-hidden="true" /> 导出
            </button>
            <button type="button" onClick={() => importRef.current?.click()}>
              <Upload aria-hidden="true" /> 导入
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importWorld(event)}
              hidden
            />
          </div>

          <label className="simplified-toggle">
            <span>
              <CircleGauge aria-hidden="true" />
              简化模式 / Low power
            </span>
            <input
              type="checkbox"
              checked={simplified}
              onChange={(event) => setSimplified(event.target.checked)}
            />
          </label>
        </section>
      </aside>

      <div className="game-quick-actions">
        <button type="button" onClick={() => canvasRef.current?.resetCamera()}>
          <Gamepad2 aria-hidden="true" />
          <span>重置视角</span>
        </button>
        <button type="button" onClick={() => void shareScreenshot()}>
          <Camera aria-hidden="true" />
          <span>截图 / 分享</span>
        </button>
        <button type="button" onClick={() => void shareScreenshot()} className="share-icon-only">
          <Share2 aria-hidden="true" />
          <span>Share</span>
        </button>
      </div>

      <footer className="game-statusbar">
        <span className="desktop-hint">
          拖动旋转 · 滚轮缩放 · 点击放置 · R 旋转 · Delete 删除
        </span>
        <span className="mobile-hint">单指旋转 · 双指缩放 · 点击放置</span>
        <strong>{status}</strong>
      </footer>
    </main>
  );
}
