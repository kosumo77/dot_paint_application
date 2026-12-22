# DotPix Editor 技術ドキュメント
このディレクトリには、DotPix Editor プロジェクトの各ファイルごとの詳細なドキュメントが格納されています。AIエージェント向けの簡潔なガイドは [AGENTS.md](../AGENTS.md) を参照してください。
## 目次
- **[コア・ストア](./core/core.md)**: アプリの統括、Zustandストア、型定義など。
- **[UI 共通部品](./components/ui/ui.md)**: Button, Icon, Input, Modal などの再利用可能な部品。
- **[レイアウト](./components/layout/layout.md)**: 画面の骨組みを作るコンテナ。
- **[機能別コンポーネント](./components/features/features.md)**: Topbar, Toolbar, Canvas 内の個別パーツ。
- **[モーダル](./components/modals/modals.md)**: インポート、色置換などのダイアログ。
- **[カスタムフック](./hooks/hooks.md)**: 描画ツール・色変換ロジック。
- **[ユーティリティ](./utils/utils.md)**: 色計算やIndexedDB永続化ヘルパー。
## アーキテクチャ概要
本アプリケーションは **Zustand ストアによる一元状態管理** と **直接DOM操作による高速Canvas描画** を組み合わせています。
### データフロー
1. **状態管理**: `src/store/useStore.ts` がプロジェクト・UI状態・履歴・レイヤー操作を一元管理。
2. **永続化**: `src/utils/db.ts`（`idb`）を通じて IndexedDB に自動保存し、最後のプロジェクトIDを `localStorage` に保持。
3. **レンダリング**: `PixelCanvas` が各レイヤーの `<canvas>` を描画し、ドラッグ中の連続描画（ペン/ブラシ/消しゴム）は `App.tsx` から `requestAnimationFrame` 経由で直接更新して `mouseup` 時にストアへ確定。
