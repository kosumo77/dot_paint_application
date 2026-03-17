# カスタムフック

## useHistory.ts
`src/hooks/useHistory.ts`
Undo/Redo スタックを管理します。過去のレイヤー状態を保存し、時間軸上の現在の位置を追跡します。

---

## usePixelProject.ts
`src/hooks/usePixelProject.ts`
ドット絵プロジェクトの論理状態を扱います。レイヤーの管理（追加・削除）、リサイズ（補間処理付）、キャンバスのリセットなどを含みます。

---

## useDrawingTools.ts
`src/hooks/useDrawingTools.ts`
現在選択されているツール、スポイトによる色取得、および描画操作（ピクセル更新、塗りつぶし）の実行ロジックを集約しています。

---

## useColorTransformation.ts
`src/hooks/useColorTransformation.ts`
「相対色置換」機能の高度なロジックを保持します。一括色変換時に陰影を保持するための HSL ベースのシフト処理を行います。

---

## useLocalStorage.ts
`src/hooks/useLocalStorage.ts`
アプリケーションの状態をブラウザの Local Storage と同期する永続化フックです。プロジェクトデータの自動シリアライズ/デシリアライズ機能を含みます。
