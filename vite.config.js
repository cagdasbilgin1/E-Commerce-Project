import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

const catalogPrefix = '/api/catalog'

export default defineConfig(({ mode }) => {
  const { CATALOG_PROXY_TARGET } = loadEnv(mode, process.cwd(), 'CATALOG_PROXY_')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '^/api/(?:auth|commerce)/': {
          target: CATALOG_PROXY_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
          rewrite: path => path.slice('/api'.length),
        },
        '^/api/catalog/categories/[^/]+\\.jpg$': {
          target: CATALOG_PROXY_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
          rewrite: path => path.slice('/api'.length),
        },
        [`^${catalogPrefix}/(?:categories|products)(?:[/?]|$)`]: {
          target: CATALOG_PROXY_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
          rewrite: path => path.slice(catalogPrefix.length),
        },
      },
    },
  }
})
