# ユーティリティ

## colorUtils.ts
`src/utils/colorUtils.ts`
色変換と比較のための低レベルな数学関数群です。

**関数:**
- `hexToRgb / rgbToHex`: 基本的な形式変換。
- `rgbToHsl / hslToRgb`: HSL 色空間のサポート。
- `getSquaredDistance`: 2乗エルクリード距離を用いた高速な色近似判定。

---

## projectSerializer.ts
`src/utils/projectSerializer.ts`
複雑なプロジェクトオブジェクトを、Local Storage の保存効率を高めるために数値ベースの軽量形式に変換します。

**主なメソッド:**
- `serializeProject`: 16進数文字列を24bit整数数値に変換。
- `deserializeProject`: 数値データを人間が読みやすい文字列形式に復元。
