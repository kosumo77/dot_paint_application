# UI 共通部品

## Button.tsx
`src/components/ui/Button.tsx`
アイコン、ラベル、様々なスタイルバリエーションをサポートする汎用ボタンコンポーネントです。

**Props:**
- `label`: 表示テキスト。
- `iconLeft / iconRight`: 表示するアイコン名。
- `variant`: `'primary' (青) | 'secondary' (グレー) | 'ghost' (背景なし) | 'danger' (赤)`。
- `size`: `'sm' | 'md' | 'lg'`。

---

## Icon.tsx
`src/components/ui/Icon.tsx`
`lucide-react` アイコンのラッパーです。アイコン名を一括管理し、アプリ全体で統一されたスタイルを適用します。

---

## Input.tsx
`src/components/ui/Input.tsx`
フォーカスエフェクトやアイコン表示をサポートする、デザイン済みのテキスト入力コンポーネントです。

**特徴:**
- `isMonospace`: カラーコード等に適した等幅フォントオプション。
- `icon`: 左側に配置するアイコン。
- `error`: エラーメッセージの表示。

---

## Modal.tsx
`src/components/ui/Modal.tsx`
React Portal を使用して最前面に描画される、再利用可能なダイアログコンポーネントです。

**Props:**
- `title`: ヘッダーのタイトル。
- `footer`: 下部のボタンエリア。
- `maxWidth`: `'sm' | 'md' | 'lg' | 'xl'`。

---

## ColorPicker.tsx
`src/components/ui/ColorPicker.tsx`
`react-colorful` を統合したカラーピッカーです。ポータルベースのポップオーバーと、直接編集可能な16進数入力欄を備えています。

---

## ColorPalette.tsx
`src/components/ui/ColorPalette.tsx`
カラーチップのグリッドを表示します。履歴やレイヤー内の使用色リストに使用されます。
