# AGENTS.md
**DotPix Editor**（`dot_picture_application`）で作業するAIコーディングエージェント向けのガイドラインです。
## 概要
DotPix Editor はマルチレイヤー対応のドット絵エディタです。
- **UI**: React 19 + TypeScript + Tailwind CSS v4 + `lucide-react` + `react-colorful`
- **ビルド / デプロイ**: Vite 7 + Cloudflare Workers（`wrangler` / `@cloudflare/vite-plugin`）
- **状態管理**: Zustand（`src/store/useStore.ts`）
- **永続化**: IndexedDB（`idb` / `src/utils/db.ts`）+ 最後に開いたプロジェクトIDを `localStorage`（`dot-pix-project-id`）に保存
- **テスト**: Playwright E2E（`tests/editor.spec.ts`）
## コマンド
```bash
pnpm dev                    # Vite開発サーバーを起動 (http://localhost:5173)
pnpm build                  # TypeScriptビルド (tsc -b) + Viteバンドル
pnpm lint                   # リポジトリ全体にESLintを実行
pnpm preview                # ビルド後にローカルWranglerプレビューを起動
pnpm deploy                 # ビルドしてCloudflare Workersへデプロイ
pnpm exec playwright test   # Playwright E2Eテストを実行
```
コードを変更したら、必ず `pnpm build` と `pnpm lint` を実行してください。
## アーキテクチャとデータフロー
1. **単一情報源（`src/store/useStore.ts`）**:
   - `project`, `activeLayerId`, `zoom`, `showGrid`, `currentTool`, `currentColor`, `colorHistory`, `brushSize`, `history`, `historyIndex` を保持します。
   - プロジェクト・レイヤー・履歴のアクション（`initStore`, `setProject`, `updateLayers`, `addLayer`, `deleteLayer`, `toggleLayerVisibility`, `moveLayer`, `selectColor`, `saveToHistory`, `undo`, `redo`, `resizeProject`, `resetProject`, `saveToDB`）を提供します。
   - 純粋ヘルパー（`pushHistory`, `cloneLayers`, `getZoomForSize`, `generateLayerId`, `createNewLayer`）も同ファイルに配置しています。
2. **永続化（`src/utils/db.ts`）**:
   - IndexedDB データベース `dot-picture-db` の `projects` オブジェクトストアに `{ id, name, project, updatedAt }` を保存します。
   - 旧 `localStorage` ベースのフック・シリアライザ（`useLocalStorage`, `useHistory`, `usePixelProject`, `projectSerializer`）は削除済みです。並行する状態管理フックを再導入しないでください。
3. **高速描画パイプライン（`src/App.tsx` + `src/components/canvas/PixelCanvas.tsx`）**:
   - `pencil`, `brush`, `eraser` ではポインタ移動ごとのReact再描画を避けるため、`App.tsx` が `activePixelsRef.current` を直接更新し、`requestAnimationFrame` 内で `<canvas data-layer-id="...">` に直接描画します。
   - `mouseup` 時に `activePixelsRef.current` を `setProject` + `saveToHistory` でZustandへ1回だけ確定反映します。
   - `fill` と `eyedropper` は `useDrawingTools.ts` の `executeTool(index)` に委譲し、**`isDrawing.current = true` を設定してはいけません**（設定すると `mouseup` 時に古いrefデータで塗りつぶし結果が上書きされます）。
4. **ドメインフック（`src/hooks/`）**:
   - `useDrawingTools.ts`: `useStore` から状態・アクションを参照し（重複するローカル `useState` は持たない）、`activeLayer` と `activeLayerColors`（頻度上位16色）の算出、スタックベースの `floodFill`、スポイト処理（`eyedropper`）を実装します。
   - `useColorTransformation.ts`: 陰影を保つHSLシフトベースの相対色一括置換を行います。
5. **ユーティリティ（`src/utils/`）**:
   - `colorUtils.ts`: `hexToRgb`, `rgbToHex`, `rgbToHsl`, `hslToRgb`, `getSquaredDistance`。
   - `db.ts`: IndexedDB CRUDラッパー（`saveProject`, `getProject`, `getAllProjects`, `deleteProject`）。
## 重要な不変条件と注意点
- **レイヤー順序**: `LayerManager` では `project.layers[0]` が**最前面**です。DOMの重なり順をUIと一致させるため、`App.tsx` は `[...project.layers].reverse()` で描画します。選択中の `PixelCanvas` に `z-10` を固定付与しないでください。
- **ピクセル保存形式**: `layer.pixels` は長さ `width * height` のフラットな行優先配列 `(string | null)[]` で、`#rrggbb` 文字列または `null`（透明）を格納します。インデックス計算式は `y * width + x` です。
- **Zustandの副作用**: `set((state) => ...)` のupdater関数内で `get().saveToHistory(...)` を呼び出さないでください。`set` 内では `pushHistory(state.history, state.historyIndex, newLayers)` を使うか、`set` の後に `saveToHistory` を呼びます。
- **上限値**: `MAX_HISTORY = 50`、`MAX_LAYERS = 30`。
- **未使用の依存関係**: `package.json` の `jszip` は現在 `src/` 内でインポートされていません。
- **アイコンの型付け**: `src/components/ui/Icon.tsx` では `any` を使わず、`lucide-react` の `LucideIcon` を使用します。
## ディレクトリ構成
- `src/App.tsx`: レイアウト統合、ショートカット（`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, `Ctrl/Cmd+Y`）、直接Canvas描画、PNGエクスポート
- `src/types.ts`: 共通型定義（`Tool`, `Layer`, `Project`）
- `src/store/useStore.ts`: Zustandストアおよびプロジェクト・レイヤー・履歴ロジック
- `src/hooks/`: `useDrawingTools.ts`, `useColorTransformation.ts`
- `src/utils/`: `colorUtils.ts`, `db.ts`
- `src/components/canvas/`: `PixelCanvas.tsx`, `GridOverlay.tsx`, `CanvasStatusBar.tsx`
- `src/components/layers/`: `LayerManager.tsx`
- `src/components/layout/`: `Topbar.tsx`, `Toolbar.tsx`, `CanvasContainer.tsx`
- `src/components/modals/`: `ImageImportModal.tsx`, `ColorReplaceModal.tsx`
- `src/components/toolbar/`: `ToolGroup.tsx`, `ColorSection.tsx`
- `src/components/topbar/`: `GridSizeSelector.tsx`, `ProjectActions.tsx`, `HistoryControls.tsx`, `ZoomControl.tsx`
- `src/components/ui/`: `Button.tsx`, `ColorPalette.tsx`, `ColorPicker.tsx`, `Icon.tsx`, `Input.tsx`, `Modal.tsx`
- `docs/`: 技術ドキュメント（入口は `docs/README.md`）
- `tests/editor.spec.ts`: Playwright E2Eスモークテスト
## コーディング規約とワークフロー
- TypeScriptを厳格に保ち、ESLintをクリーン（エラー 0 / 警告 0）に維持する。
- 余分な空行や空白のみの行を追加しない。
- コンポーネントのPropsには適切な型を付け、`any` を避ける。
- 検証済みの変更は明確なコミットメッセージでGitに記録する。
