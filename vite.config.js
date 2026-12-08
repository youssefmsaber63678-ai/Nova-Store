import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    // أثناء التطوير: أي طلب /api بيتحوّل للباك إند على بورت 3000
    proxy: { '/api': 'http://localhost:3000' },
  },
})
