import { registerSW } from 'virtual:pwa-register'

/*
 * Pembaruan otomatis: versi baru langsung dipakai, tapi reload ditunda selama ada form atau
 * dialog terbuka supaya isian yang sedang diketik tidak hilang.
 */
function whenIdle(action: () => void) {
  if (document.querySelector('form, dialog')) setTimeout(() => whenIdle(action), 3000)
  else action()
}

const update = registerSW({
  immediate: true,
  onNeedRefresh: () => whenIdle(() => update()),
  // juga berlaku untuk tab lain yang ikut berpindah versi
  onNeedReload: () => whenIdle(() => location.reload()),
  onRegisteredSW(_url, registration) {
    // App ter-install sering hanya dilanjutkan dari background, tanpa navigasi baru: cek manual
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registration?.update().catch(() => {}) // tanpa sinyal: coba lagi nanti
    })
  },
})
