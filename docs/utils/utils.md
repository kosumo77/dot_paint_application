# ユーティリティ
## colorUtils.ts
`src/utils/colorUtils.ts`
色変換と比較のための低レベルな数学関数群です。
**関数:**
- `hexToRgb / rgbToHex`: 基本的な形式変換。
- `rgbToHsl / hslToRgb`: HSL 色空間のサポート。
- `getSquaredDistance`: 2乗ユークリッド距離を用いた高速な色近似判定。
## db.ts
`src/utils/db.ts`
`idb` を利用した IndexedDB ラッパーです。データベース `dot-picture-db` の `projects` ストアに対してプロジェクトデータを読み書きします。
**主なメソッド:**
- `saveProject(id, name, project)`: プロジェクトを `updatedAt` 付きで保存。
- `getProject(id)`: 指定IDのプロジェクトを取得。
- `getAllProjects()`: 保存済みプロジェクト一覧を取得。
- `deleteProject(id)`: 指定IDのプロジェクトを削除。
