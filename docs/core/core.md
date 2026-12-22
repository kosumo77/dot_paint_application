# コア・ストア
## App.tsx
`src/App.tsx`
アプリケーションのメインエントリーポイントであり、オーケストレーターです。`useStore` と各種ドメインフック・UIコンポーネントを接続します。
**主な責務:**
- UIレイアウトの組み立て（コンポジション）。
- 高速描画のための直接DOM更新（`activePixelsRef` + `requestAnimationFrame`）と `mouseup` 時のストア同期。
- グローバルなキーボードショートカット（Undo/Redo）。
- PNGエクスポートとモーダルの表示状態管理。
## useStore.ts
`src/store/useStore.ts`
Zustand によるアプリケーション全体の単一情報源（Single Source of Truth）です。
**主な状態:**
- `projectId`, `projectName`, `project`, `activeLayerId`
- `zoom`, `showGrid`, `currentTool`, `currentColor`, `colorHistory`, `brushSize`
- `history`, `historyIndex`（最大50件）
**主なアクション:**
- 初期化・保存: `initStore`, `saveToDB`, `setProject`, `resetProject`, `resizeProject`
- レイヤー操作: `updateLayers`, `addLayer`（最大30枚）, `deleteLayer`, `toggleLayerVisibility`, `moveLayer`
- 履歴操作: `saveToHistory`, `undo`, `redo`, `canUndo`, `canRedo`
- UI操作: `setActiveLayerId`, `setZoom`, `setShowGrid`, `setCurrentTool`, `setCurrentColor`, `selectColor`, `setBrushSize`
## types.ts
`src/types.ts`
プロジェクト全体で使用される共通の型定義を管理します。
**主要な型:**
- `Tool`: `'pencil' | 'eraser' | 'fill' | 'eyedropper' | 'brush'`
- `Layer`: 単一の描画レイヤーの構造（`id`, `name`, `visible`, `pixels`）。
- `Project`: プロジェクト全体の構造（`width`, `height`, `layers`）。
