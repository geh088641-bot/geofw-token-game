# Tiny World Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a production-ready, mobile-responsive 3D world editor, local progress system, local saves, and disabled on-chain reward center to the existing GTT token website without regressing existing routes.

**Architecture:** A native Next.js client route owns a small procedural Three.js engine. Pure TypeScript modules own world validation, rewards, and versioned storage behind explicit interfaces. The existing site receives only navigation links and route-chrome classes.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.9, Tailwind CSS 3.4, Three.js r185, Vitest, static export.

## Global Constraints

- Preserve all current uncommitted token-site changes and existing routes.
- Do not copy Tiny World Builder source code or third-party art assets.
- Keep `ENABLE_ONCHAIN_REWARDS` equal to `false`.
- Never add wallet private keys, seed phrases, admin signatures, or live secrets.
- Cap world saves at three and world names at 32 characters.
- Keep the output compatible with `next.config.ts` static export.

---

### Task 1: Pure Game Contracts And Validation

**Files:**
- Create: `lib/game/types.ts`
- Create: `lib/game/world.ts`
- Test: `tests/game/world.test.ts`

**Interfaces:**
- Produces: `WorldData`, `WorldCell`, `createWorld(name)`, `sanitizeWorldName(name)`, `parseWorldData(value)`, `updateCell(world, x, z, patch)`.

- [ ] Write failing tests for safe names, valid imports, invalid imports, world creation, and immutable cell updates.
- [ ] Run `pnpm test tests/game/world.test.ts` and confirm missing-module failures.
- [ ] Implement the minimal contracts and validators.
- [ ] Run the focused test and confirm all cases pass.

### Task 2: Reward And Progress Module

**Files:**
- Create: `lib/game/progress.ts`
- Create: `lib/game/rewards.ts`
- Test: `tests/game/progress.test.ts`

**Interfaces:**
- Consumes: `PlayerProgress`, `RewardClaimRequest` from `lib/game/types.ts`.
- Produces: `loadProgress`, `saveProgress`, `applyReward`, `applyEntryRewards`, `recordPlacement`, `recordWorldSave`, `ENABLE_ONCHAIN_REWARDS`.

- [ ] Write failing tests for first entry, daily entry, first building, first save, tutorial completion, idempotency, and level calculation.
- [ ] Confirm the focused tests fail because the module is absent.
- [ ] Implement pure reward rules plus a storage-backed repository.
- [ ] Confirm focused and full tests pass.

### Task 3: Versioned Local World Storage

**Files:**
- Create: `lib/game/storage.ts`
- Test: `tests/game/storage.test.ts`

**Interfaces:**
- Consumes: `WorldData`, `WorldSummary`, `WorldStorageAdapter`, `parseWorldData`.
- Produces: `LocalStorageAdapter` with `listWorlds`, `loadWorld`, `saveWorld`, `renameWorld`, and `deleteWorld`.

- [ ] Write failing tests for save/load, chronological summaries, rename, delete, three-slot enforcement, invalid JSON, and malformed records.
- [ ] Confirm the tests fail for the expected missing implementation.
- [ ] Implement resilient versioned local storage.
- [ ] Confirm focused and full tests pass.

### Task 4: Three.js Runtime

**Files:**
- Create: `components/game/WorldCanvas.tsx`
- Create: `components/game/scene.ts`

**Interfaces:**
- Consumes: `WorldData`, selected tool, selected terrain, and mutation callbacks.
- Produces: pointer/touch editing, orbit/zoom, `rotateSelection`, `deleteSelection`, `captureScreenshot`, and a complete `dispose` lifecycle.

- [ ] Add `three` and its TypeScript types.
- [ ] Implement procedural terrain, buildings, trees, roads, and decoration meshes with stable cell metadata.
- [ ] Implement raycasting, selection, placement, rotation, deletion, OrbitControls, resize handling, visibility pause, low-power mode, and cleanup.
- [ ] Confirm type checking and build succeed before adding UI state.

### Task 5: Responsive Game Shell And Saves UI

**Files:**
- Create: `app/game/layout.tsx`
- Create: `app/game/page.tsx`
- Create: `components/game/GameChromeGuard.tsx`
- Create: `components/game/GameShell.tsx`
- Create: `app/game/game.css`
- Modify: `app/layout.tsx`
- Modify: `components/SiteHeader.tsx`

**Interfaces:**
- Consumes: Three.js runtime, progress module, and local adapter.
- Produces: bilingual top bar, desktop left tools, right player panel, mobile bottom tray, world manager, reset/new/save/load/rename/delete, screenshot/share, status bar, and homepage return.

- [ ] Wire `/game` with a full-screen route layout that restores body state on unmount.
- [ ] Add desktop and mobile controls without nested cards or canvas occlusion.
- [ ] Connect all editor commands to progress and save state.
- [ ] Add user-visible errors for full slots, malformed saves, denied clipboard/share, and WebGL startup failure.

### Task 6: Rewards And About Routes

**Files:**
- Create: `app/game/rewards/page.tsx`
- Create: `components/game/RewardsCenter.tsx`
- Create: `app/game/about/page.tsx`
- Create: `THIRD_PARTY_NOTICES.md`
- Create: `licenses/Tiny-World-Builder-AGPL-3.0.txt`

**Interfaces:**
- Consumes: local player progress and `ENABLE_ONCHAIN_REWARDS`.
- Produces: task history, points, level, chain-reward status, disabled wallet claim, and open-source acknowledgements.

- [ ] Build the local rewards view with the required non-tradable notice.
- [ ] Keep the wallet button disabled while the feature flag is false.
- [ ] Add visible upstream and Three.js acknowledgements and license links.

### Task 7: Homepage Entry And Deployment Safety

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/SiteHeader.tsx`
- Modify: `.env.example`
- Modify: `package.json`

**Interfaces:**
- Produces: `/game` links in the hero and navigation, real lint/test scripts, and future environment-variable names without values.

- [ ] Add “进入游戏 / Play Game” to the hero and “Play Game” to the navigation.
- [ ] Preserve contract, wallet, logo, metadata, and existing deployment settings.
- [ ] Add only placeholder names for future Supabase and reward service configuration.

### Task 8: Verification And Production Export

**Files:**
- Generated: `out/`
- Generated: `/private/tmp/gtt-game-cloudflare-upload.zip`

**Interfaces:**
- Consumes: completed application.
- Produces: reproducible static export and upload artifact.

- [ ] Run `pnpm lint` and require exit code 0.
- [ ] Run `pnpm test` and require zero failures.
- [ ] Run `pnpm build` and require exit code 0 with `/game/`, `/game/rewards/`, and `/game/about/` exported.
- [ ] Scan tracked and generated frontend files for private-key, seed-phrase, and secret patterns.
- [ ] Start the production export locally and run Playwright desktop/mobile smoke checks, screenshots, console inspection, and canvas pixel checks.
- [ ] Package the verified `out/` directory for Cloudflare static upload without changing the live domain.
