import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createAiHandler } from './server/aiHandler.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const aiMiddleware = (server) => {
    server.middlewares.use('/api/ai', createAiHandler(env))
  }

  return {
    plugins: [
      react(),
      {
        name: 'mindmate-ai-proxy',
        configureServer: aiMiddleware,
        configurePreviewServer: aiMiddleware,
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/recharts')) return 'recharts';
            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'vendor';
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      css: true,
    },
  }
})
