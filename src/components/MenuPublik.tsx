"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const MENU = [
  { href: '/', label: 'Beranda' },
  { href: '/public/dosen', label: 'Dosen' },
  { href: '/public/berita', label: 'Berita' },
  { href: '/public/testimoni', label: 'Testimoni' },
]

const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2'

// Menu untuk halaman publik. Tidak tampil saat halaman disematkan lewat iframe (mis. di CMS).
// Di layar lebar menu menumpang di atas foto, lalu berlatar putih setelah halaman digulir.
export default function MenuPublik() {
  const pathname = usePathname()
  const [digulir, setDigulir] = useState(false)
  const [terbuka, setTerbuka] = useState(false)

  useEffect(() => {
    const periksa = () => setDigulir(window.scrollY > 40)
    periksa()
    window.addEventListener('scroll', periksa, { passive: true })
    return () => window.removeEventListener('scroll', periksa)
  }, [])

  return (
    <header
      data-digulir={digulir || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setTerbuka(false)
      }}
      className="group/menu fixed inset-x-0 top-0 z-50 bg-white text-arang shadow-md transition-colors duration-300 md:not-data-digulir:bg-white/15 md:not-data-digulir:text-white md:not-data-digulir:shadow-none embed:hidden"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between px-5 sm:px-8 md:h-20">
        <Link href="/" onClick={() => setTerbuka(false)} className={`flex h-16 items-center text-xl font-bold tracking-widest whitespace-nowrap md:text-2xl ${FOKUS}`}>
          SI-AKADEMIK
        </Link>
        <button
          type="button"
          aria-expanded={terbuka}
          aria-controls="menu-publik"
          onClick={() => setTerbuka(!terbuka)}
          className={`-mr-3 flex size-11 items-center justify-center md:hidden ${FOKUS}`}
        >
          <span className="sr-only">{terbuka ? 'Tutup menu' : 'Buka menu'}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={terbuka ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
          </svg>
        </button>
        <nav
          id="menu-publik"
          aria-label="Navigasi utama"
          className={`${terbuka ? 'flex' : 'hidden'} w-full flex-col pb-5 text-sm font-medium tracking-wide uppercase md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:pb-0`}
        >
          {MENU.map((menu) => (
            <Link
              key={menu.href}
              href={menu.href}
              onClick={() => setTerbuka(false)}
              aria-current={pathname === menu.href || (menu.href !== '/' && pathname.startsWith(`${menu.href}/`)) ? 'page' : undefined}
              className={`flex min-h-12 items-center border-b border-slate-200 hover:text-marun aria-[current=page]:text-marun md:border-0 md:group-not-data-digulir/menu:hover:text-jingga md:group-not-data-digulir/menu:aria-[current=page]:text-jingga ${FOKUS}`}
            >
              {menu.label}
            </Link>
          ))}
          {/* /admin mengarahkan ke /login bila belum masuk, dan langsung ke panel bila sudah. */}
          <Link
            href="/admin"
            prefetch={false}
            className={`mt-5 flex min-h-11 items-center justify-center rounded-full tombol-ungu px-7 text-white hover:brightness-125 md:mt-0 ${FOKUS}`}
          >
            Masuk
          </Link>
        </nav>
      </div>
    </header>
  )
}
