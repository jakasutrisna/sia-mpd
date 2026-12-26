"use client"

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const MENU = [
  { href: '/', label: 'Beranda' },
  { href: '/public/dosen', label: 'Dosen' },
  { href: '/public/berita', label: 'Berita' },
  { href: '/public/testimoni', label: 'Testimoni' },
]

const tanpaLangganan = () => () => {}
const sedangDisematkan = () => window.self !== window.top

// Menu untuk halaman publik. Tidak tampil saat halaman disematkan lewat iframe (mis. di CMS).
// HTML dari server selalu tanpa menu, supaya menu tidak sempat berkedip di dalam iframe.
export default function MenuPublik() {
  const disematkan = useSyncExternalStore(tanpaLangganan, sedangDisematkan, () => true)
  const pathname = usePathname()

  if (disematkan) return null

  return (
    <header className="bg-blue-950 font-[family-name:var(--font-geist-sans)] text-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center text-sm font-bold whitespace-nowrap sm:text-lg sm:tracking-wide">
          SI-AKADEMIK
        </Link>
        <nav aria-label="Navigasi utama" className="flex items-center gap-2 text-[13px] font-medium sm:gap-6 sm:text-sm">
          {MENU.map((menu) => (
            <Link
              key={menu.href}
              href={menu.href}
              aria-current={pathname === menu.href || (menu.href !== '/' && pathname.startsWith(`${menu.href}/`)) ? 'page' : undefined}
              // Di HP, Beranda cukup lewat logo supaya menu tidak sesak
              className={`${menu.href === '/' ? 'hidden sm:flex' : 'flex'} min-h-11 items-center border-b-2 border-transparent text-blue-100 hover:text-white aria-[current=page]:border-white aria-[current=page]:text-white`}
            >
              {menu.label}
            </Link>
          ))}
          <Link
            href="/admin"
            prefetch={false}
            className="flex min-h-11 items-center rounded-lg border border-blue-300/50 px-2.5 hover:bg-white/10"
          >
            Masuk
          </Link>
        </nav>
      </div>
    </header>
  )
}
