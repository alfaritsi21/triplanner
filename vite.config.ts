import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt': versi baru menunggu, lalu diterapkan src/pwa.ts saat tidak ada form terbuka
      registerType: 'prompt',
      manifest: {
        id: '/',
        name: 'Triplanner',
        short_name: 'Triplanner',
        description: 'Rencana trip dan kontrol budget',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#FBF4EC',
        background_color: '#FBF4EC',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Hanya aset statis app. Tanpa runtimeCaching: request ke Supabase selalu langsung ke jaringan.
        globPatterns: ['**/*.{js,css,html,png}', '**/*latin*.woff2'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
