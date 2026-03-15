import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // ビルド出力先を明示的に dist に設定（Viteのデフォルト）
  build: {
    outDir: 'dist',
  },
  // デプロイ先を選ばないように相対パスでビルド
  base: './',
})
