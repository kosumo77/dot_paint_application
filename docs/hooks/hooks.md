# カスタムフック
状態管理（プロジェクト・履歴・永続化）は `src/store/useStore.ts` に一元化されています。カスタムフックはストアを参照するドメインロジックのみを担当します。
## useDrawingTools.ts
`src/hooks/useDrawingTools.ts`
`useStore` の状態を参照し、アクティブレイヤー情報・使用色パレット抽出（頻度上位16色）・塗りつぶし（`floodFill`）・スポイト（`eyedropper`）の実行ロジックを提供します。独自の `useState` は持ちません。
## useColorTransformation.ts
`src/hooks/useColorTransformation.ts`
「相対色置換」機能のロジックを保持します。一括色変換時に陰影を保持するための HSL ベースのシフト処理を行います。
