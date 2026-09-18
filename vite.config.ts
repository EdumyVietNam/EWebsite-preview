import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import svgr from 'vite-plugin-svgr'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      tailwindcss(),
      svgr({
        svgrOptions: {
          icon: true,
          replaceAttrValues: {
            '#0F172A': 'currentColor',
          },
        },
      }),
      react(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      proxy: {
        '/authen-module': {
          target:
            env.AUTH_PROXY_TARGET || 'https://production.nhathungdev.site',
          changeOrigin: true,
        },
      },
    },
  }
})
