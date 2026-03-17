# 機能別コンポーネント

## Topbar 機能
- **GridSizeSelector.tsx**: 16x16〜128x128のプリセット選択ドロップダウン。
- **ProjectActions.tsx**: インポート、色置換、リセット、書き出しボタン。
- **HistoryControls.tsx**: 元に戻す（Undo）、やり直し（Redo）ボタン。
- **ZoomControl.tsx**: キャンバス拡大率調整スライダー。

## Toolbar 機能
- **ToolGroup.tsx**: ペン、ブラシ（サイズ選択付）、消しゴム、塗りつぶし、スポイトツールの選択。
- **ColorSection.tsx**: メインのカラーピッカーと、レイヤー内使用色・履歴パレットの統合。

## Canvas 機能
- **PixelCanvas.tsx**: HTML5 Canvas 2D API を使用した描画エンジンの核。`memo` 化により最適化。
- **GridOverlay.tsx**: 動的なSVG背景を使用した点線グリッドの描画。
- **CanvasStatusBar.tsx**: ピクセル寸法とグリッド表示切り替え。

## レイヤー管理
- **LayerManager.tsx**: 全レイヤーのリスト。表示切り替え、追加・削除、並べ替えをサポート。
