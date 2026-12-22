# AGENTS.md
Guidelines for AI coding agents working in **DotPix Editor** (`dot_picture_application`).
## Overview
DotPix Editor is a multi-layer pixel art editor built with:
- **UI**: React 19 + TypeScript + Tailwind CSS v4 + `lucide-react` + `react-colorful`
- **Build / Deploy**: Vite 7 + Cloudflare Workers (`wrangler` / `@cloudflare/vite-plugin`)
- **State**: Zustand (`src/store/useStore.ts`)
- **Persistence**: IndexedDB via `idb` (`src/utils/db.ts`) + last project ID pointer in `localStorage` (`dot-pix-project-id`)
- **Testing**: Playwright E2E (`tests/editor.spec.ts`)
## Commands
```bash
npm run dev                 # Start Vite dev server (http://localhost:5173)
npm run build               # TypeScript project build (`tsc -b`) + Vite bundle
npm run lint                # ESLint across repository
npm run preview             # Build + local Wrangler dev preview
npm run deploy              # Build + deploy to Cloudflare Workers
npx playwright test         # Run Playwright E2E tests
```
Always run `npm run build` and `npm run lint` after modifying code.
## Architecture & Data Flow
1. **Single Source of Truth (`src/store/useStore.ts`)**:
   - Owns `project`, `activeLayerId`, `zoom`, `showGrid`, `currentTool`, `currentColor`, `colorHistory`, `brushSize`, `history`, `historyIndex`.
   - Owns project/layer/history actions: `initStore`, `setProject`, `updateLayers`, `addLayer`, `deleteLayer`, `toggleLayerVisibility`, `moveLayer`, `selectColor`, `saveToHistory`, `undo`, `redo`, `resizeProject`, `resetProject`, `saveToDB`.
   - Pure helpers (`pushHistory`, `cloneLayers`, `getZoomForSize`, `generateLayerId`, `createNewLayer`) live alongside the store.
2. **Persistence (`src/utils/db.ts`)**:
   - Stores `{ id, name, project, updatedAt }` in IndexedDB database `dot-picture-db`, object store `projects`.
   - Legacy `localStorage` pixel serialization (`useLocalStorage`, `useHistory`, `usePixelProject`, `projectSerializer`) has been removed. Do not reintroduce parallel state hooks.
3. **High-Frequency Drawing Pipeline (`src/App.tsx` + `src/components/canvas/PixelCanvas.tsx`)**:
   - For `pencil`, `brush`, and `eraser`, `App.tsx` mutates `activePixelsRef.current` and draws directly onto `<canvas data-layer-id="...">` inside `requestAnimationFrame` to avoid React re-renders per pointer move.
   - On `mouseup`, `activePixelsRef.current` is committed once to Zustand via `setProject` + `saveToHistory`.
   - For `fill` and `eyedropper`, `App.tsx` delegates to `executeTool(index)` in `useDrawingTools.ts` and MUST NOT set `isDrawing.current = true` (otherwise `mouseup` overwrites the freshly filled layer with stale ref data).
4. **Domain Hooks (`src/hooks/`)**:
   - `useDrawingTools.ts`: reads state/actions from `useStore` (no duplicate local `useState`), computes `activeLayer` and `activeLayerColors` (top 16 colors by frequency), implements stack-based `floodFill` and `eyedropper`.
   - `useColorTransformation.ts`: HSL-shift relative color replacement preserving shading.
5. **Utilities (`src/utils/`)**:
   - `colorUtils.ts`: `hexToRgb`, `rgbToHex`, `rgbToHsl`, `hslToRgb`, `getSquaredDistance`.
   - `db.ts`: IndexedDB CRUD wrapper (`saveProject`, `getProject`, `getAllProjects`, `deleteProject`).
## Key Invariants & Gotchas
- **Layer Order**: `project.layers[0]` is the **topmost** layer in `LayerManager`. `App.tsx` renders `[...project.layers].reverse()` so natural DOM stacking matches the UI. Do NOT add `z-10` to the active `PixelCanvas`.
- **Pixel Storage**: `layer.pixels` is a flat row-major `(string | null)[]` of length `width * height`, storing `#rrggbb` strings or `null` (transparent). Index formula: `y * width + x`.
- **Zustand Side Effects**: Never call `get().saveToHistory(...)` inside a `set((state) => ...)` updater. Use `pushHistory(state.history, state.historyIndex, newLayers)` inside `set`, or call `saveToHistory` after `set`.
- **History Cap**: `MAX_HISTORY = 50`; `MAX_LAYERS = 30`.
- **Unused Dependencies**: `jszip` is listed in `package.json` but not currently imported anywhere in `src/`.
- **Icon Typing**: Use `LucideIcon` from `lucide-react` in `src/components/ui/Icon.tsx` instead of `any`.
## Directory Map
- `src/App.tsx`: Layout orchestration, shortcuts (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, `Ctrl/Cmd+Y`), direct canvas drawing, PNG export.
- `src/types.ts`: Shared `Tool`, `Layer`, `Project` types.
- `src/store/useStore.ts`: Zustand store and core project/layer/history logic.
- `src/hooks/`: `useDrawingTools.ts`, `useColorTransformation.ts`.
- `src/utils/`: `colorUtils.ts`, `db.ts`.
- `src/components/canvas/`: `PixelCanvas.tsx`, `GridOverlay.tsx`, `CanvasStatusBar.tsx`.
- `src/components/layers/`: `LayerManager.tsx`.
- `src/components/layout/`: `Topbar.tsx`, `Toolbar.tsx`, `CanvasContainer.tsx`.
- `src/components/modals/`: `ImageImportModal.tsx`, `ColorReplaceModal.tsx`.
- `src/components/toolbar/`: `ToolGroup.tsx`, `ColorSection.tsx`.
- `src/components/topbar/`: `GridSizeSelector.tsx`, `ProjectActions.tsx`, `HistoryControls.tsx`, `ZoomControl.tsx`.
- `src/components/ui/`: `Button.tsx`, `ColorPalette.tsx`, `ColorPicker.tsx`, `Icon.tsx`, `Input.tsx`, `Modal.tsx`.
- `docs/`: Human-readable Japanese technical documentation (start at `docs/README.md`).
- `tests/editor.spec.ts`: Playwright E2E smoke tests.
## Code Style & Workflow
- Keep TypeScript strict and ESLint clean (`0` errors, `0` warnings).
- Avoid adding unnecessary blank lines or whitespace-only lines.
- Keep component props typed and avoid `any`.
- Commit verified changes with clear git commit messages.
