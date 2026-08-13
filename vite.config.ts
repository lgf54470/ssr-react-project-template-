import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // 按依赖拆分 vendor chunk:消除 >500 kB 单 chunk,升级依赖前缓存长期命中(配合 immutable 缓存头)
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules\/(react|react-dom|scheduler)\// },
            { name: 'router-vendor', test: /node_modules\/react-router\// },
            { name: 'baseui-vendor', test: /node_modules\/@base-ui\// },
          ],
        },
      },
    },
  },
})
