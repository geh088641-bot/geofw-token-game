# Tiny World Game Design

## Context

The production token site is maintained as a Next.js 16 App Router project with React 19, TypeScript, Tailwind CSS, static export, and Netlify/Cloudflare delivery. The current token-site conversion is an uncommitted working-tree change and must be preserved. The site does not currently contain wallet-connection code; its wallet section only explains how to import GTT.

Tiny World Builder is a large static Three.js application licensed AGPL-3.0-only. Its current main branch uses a classic-script engine of roughly 40,000 lines, self-hosted Three.js r185, local saves, many optional systems, and a broad asset tree. Copying or modifying it inside the token site would impose AGPL source-availability obligations and create a large mobile/build risk. External model and texture files also do not share one clearly documented license.

## Chosen Integration

Build an original, lightweight Three.js editor as native Next.js client components at `/game`. The interaction model and low-poly world-builder concept are inspired by Tiny World Builder, but no upstream source code, models, textures, sounds, or screenshots are copied. The project will include attribution and a copy of the upstream AGPL license. This avoids licensing ambiguity while preserving the requested product direction.

The game route is isolated from the normal site chrome through a nested game layout. The existing home page, token details, styles, static export, and deployment files remain intact. The homepage and site navigation receive only a new game link.

## Architecture

- `lib/game/types.ts`: stable world, cell, progress, reward, and storage contracts.
- `lib/game/world.ts`: default-world creation, world-name sanitization, import validation, and immutable world mutations.
- `lib/game/progress.ts`: all reward rules and idempotency in one module; local persistence is accessed through an injectable storage-like interface.
- `lib/game/storage.ts`: `WorldStorageAdapter`, resilient versioned `LocalStorageAdapter`, three-slot enforcement, rename, load, list, and delete.
- `lib/game/rewards.ts`: `ENABLE_ONCHAIN_REWARDS = false`, future claim request shape, and a disabled gateway seam.
- `components/game/WorldCanvas.tsx`: Three.js scene lifecycle, procedural meshes, raycasting, orbit/touch controls, screenshot capture, visibility pause, pixel-ratio limits, and full disposal.
- `components/game/GameShell.tsx`: editor state, commands, task updates, save management, bilingual controls, and responsive panels.
- `/game/rewards`: read-only local reward center with a disabled wallet claim action.
- `/game/about`: visible Tiny World Builder and Three.js acknowledgements.

## World Model

The first version uses a 12x12 grid. Every cell stores terrain (`grass`, `dirt`, `water`, `stone`, `sand`), optional object (`building`, `tree`, `road`, `decoration`), and object rotation in quarter turns. Meshes are procedural Three.js primitives so there are no external asset-license dependencies.

Desktop controls use pointer placement, drag orbit, wheel zoom, and keyboard delete/rotate shortcuts. Mobile uses tap placement, one-finger orbit when no placement tool is armed, two-finger zoom through OrbitControls, and a collapsible bottom tool tray. The canvas uses `touch-action: none` to prevent accidental page scrolling.

## Progress And Rewards

`PlayerProgress` is stored under a versioned localStorage key. Reward application is a pure, idempotent operation. First entry grants 100 points once; first building grants 20; first save grants 30; the tutorial task grants 50 after placing a building, a tree, and a road; daily entry grants 10 once per local calendar date. Level is derived from points at 100 points per level.

Local points are explicitly non-transferable. The UI and code must never treat modified localStorage as proof for a chain reward. A future server must authenticate a wallet, validate authoritative task events, issue a nonce, and sign or execute claims from server-side infrastructure. No private key or seed phrase is accepted or stored by this frontend.

## Saves And Validation

The local adapter supports three named worlds. Each record includes version, id, name, timestamps, map data, terrain/object cells, and a progress snapshot. Parsing is guarded; malformed JSON or invalid records are ignored rather than crashing the route. Names are trimmed, stripped of control characters and markup delimiters, and limited to 32 characters. Imported world JSON is validated field-by-field and is never rendered as HTML.

## Performance And Cleanup

The renderer caps device pixel ratio at 1.75 on desktop and 1.25 on mobile. Mobile defaults to low-power mode with antialiasing and shadows reduced. The animation loop stops while the page is hidden and resumes once visible. Route unmount cancels animation frames, disconnects observers, removes listeners, disposes controls, geometries, materials, and the renderer, and removes the canvas. Initialization is guarded to one scene per mounted component.

## Testing And Acceptance

Vitest covers reward idempotency, daily rewards, world-name sanitation, import validation, three-slot saves, corrupted storage, rename, and delete. Production verification runs type checking, tests, static export build, a secret-pattern scan, and browser smoke checks at desktop and mobile sizes. Browser checks cover direct `/game/` load, homepage entry, place/rotate/delete, save/load, rewards route, screenshot action, navigation back, console errors, and nonblank canvas pixels.

## Licensing

`THIRD_PARTY_NOTICES.md` records Tiny World Builder as design inspiration, its repository URL, AGPL-3.0-only license, the fact that no upstream code/assets are included, and the date of review. A verbatim license copy is kept under `licenses/`. The game About page links to the repository, notice, and license. Three.js is listed separately under MIT.
