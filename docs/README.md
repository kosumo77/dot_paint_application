# DotPix Editor 技術ドキュメント

このディレクトリには、DotPix Editor プロジェクトの各ファイルごとの詳細なドキュメントが格納されています。

## 目次

- **[コア・コンポーネント](./core/core.md)**: アプリの統括、型定義など。
- **[UI 共通部品](./components/ui/ui.md)**: Button, Icon, Input, Modal などの再利用可能な部品。
- **[レイアウト](./components/layout/layout.md)**: 画面の骨組みを作るコンテナ。
- **[機能別コンポーネント](./components/features/features.md)**: Topbar, Toolbar, Canvas 内の個別パーツ。
- **[モーダル](./components/modals/modals.md)**: インポート、色置換などのダイアログ。
- **[カスタムフック](./hooks/hooks.md)**: 状態管理や描画ロジックのカプセル化。
- **[ユーティリティ](./utils/utils.md)**: 色計算やデータ変換ヘルパー。

## アーキテクチャ概要

本アプリケーションは **コンポジション・パターン（Composition Pattern）** を採用しています。主要な状態（State）は `src/hooks/` 内のカスタムフックで管理され、`App.tsx` で各コンポーネントへ分配されます。各部品は自身の Props 処理に集中し、副作用を最小限に抑える設計となっています。

### データフロー
1. **状態管理**: `src/hooks/` がロジックを担保。
2. **永続化**: `useLocalStorage` が `src/utils/projectSerializer.ts` を通じて効率的に保存。
3. **レンダリング**: `PixelCanvas` が HTML5 Canvas API を使用して、複数レイヤーを高速に描画。
