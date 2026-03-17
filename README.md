# DotPix Editor

React + Vite + Tailwind CSS v4 で構築された、Minecraftのアイテム作成に最適な高機能ドット絵エディタです。

## 主な機能

- **マルチレイヤー対応**: 最大30枚のレイヤー管理。表示/非表示、重なり順の変更が可能。
- **多彩な描画ツール**: ペン、消しゴム、バケツ塗り、スポイトに加え、高解像度向けのブラシツールを搭載。
- **画像インポート**: 写真を読み込み、Median Cut アルゴリズムで高品質なドット絵に自動変換。
- **相対色一括置換**: 陰影や質感を保ったまま、特定の色系統を別の色へ一括で変更（HSLシフト）。
- **自動保存と履歴**: 編集内容は localStorage に自動保存。Undo/Redo（Ctrl+Z/Y）に完全対応。
- **データ軽量化**: 保存データを数値化（シリアライズ）することで、ブラウザの容量制限内で大判サイズも保存可能。
- **PNGエクスポート**: 作成したアートを1px単位のPNG画像として書き出し。

## 技術スタック

- **Frontend**: React (TypeScript), Vite
- **Styling**: Tailwind CSS v4
- **State Management**: Custom Hooks (Composition Pattern)
- **Testing**: Playwright (E2E UI Testing)
- **Icons**: Lucide React

## 開発ガイド

### セットアップ
```bash
npm install
```

### 開発サーバー起動
```bash
npm run dev
```

### ビルド
```bash
npm run build
```

### UIテスト実行
```bash
npx playwright test
```

## ドキュメント

プロジェクトの内部構造や各コンポーネントの詳細については、[技術ドキュメント](./docs/README.md)を参照してください。
