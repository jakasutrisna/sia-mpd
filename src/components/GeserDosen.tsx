"use client"

import { useRef } from 'react'

const TOMBOL = 'flex size-12 items-center justify-center rounded-full bg-white text-arang hover:bg-jingga focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jingga'

// Deretan kartu yang bisa digeser dengan jari, papan ketik, atau tombol.
export default function GeserDosen({ children }: { children: React.ReactNode }) {
  const daftar = useRef<HTMLUListElement>(null)
  const geser = (arah: number) => {
    const el = daftar.current
    el?.scrollBy({ left: arah * el.clientWidth * 0.9 })
  }

  return (
    <>
      <ul
        ref={daftar}
        tabIndex={0}
        aria-label="Daftar dosen, bisa digeser"
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-jingga motion-safe:scroll-smooth"
      >
        {children}
      </ul>
      <div className="mt-6 flex justify-center gap-4">
        {[{ arah: -1, label: 'Geser ke kiri', d: 'M15 5l-7 7 7 7' }, { arah: 1, label: 'Geser ke kanan', d: 'M9 5l7 7-7 7' }].map((t) => (
          <button key={t.arah} type="button" aria-label={t.label} onClick={() => geser(t.arah)} className={TOMBOL}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.d} />
            </svg>
          </button>
        ))}
      </div>
    </>
  )
}
