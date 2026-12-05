import { useEffect, useRef, useState } from 'react'

/* Tab teks dengan garis bawah. Menempel di atas layar saat di-scroll; shadow hanya saat menempel. */
export default function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: string; count: number }[]; value: T; onChange: (key: T) => void }) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)

  // Penanda tepat di atas tab: kalau sudah lewat tepi atas layar, tab sedang menempel
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(sentinel.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="mt-6.5! mb-0! h-px" />
      <div data-stuck={stuck || undefined} className="sticky top-0 z-20 -mx-page bg-canvas px-page data-stuck:shadow-stuck">
        <div className="flex border-b border-track">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              aria-pressed={value === key}
              onClick={() => {
                onChange(key)
                // dari posisi menempel, isi tab baru dimulai dari atas
                if (stuck) sentinel.current!.scrollIntoView()
              }}
              className="-mb-px min-h-12 flex-1 border-b-[3px] border-transparent text-[15px] font-semibold text-muted aria-pressed:border-accent aria-pressed:font-extrabold aria-pressed:text-ink"
              data-testid={`tab-${key}`}
            >
              {label}
              <span className="ml-1.5 text-xs font-semibold text-muted">{count}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
