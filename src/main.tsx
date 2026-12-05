import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { isConfigured } from './lib/supabase'
import './pwa'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isConfigured ? (
      <App />
    ) : (
      <p className="p-page">
        Konfigurasi belum lengkap: isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env, lalu jalankan ulang.
      </p>
    )}
  </StrictMode>,
)
