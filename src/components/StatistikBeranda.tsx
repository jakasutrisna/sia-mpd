"use client"

import { useState } from 'react'
import { labelProdi } from '@/src/utils/prodi'
import type { StatistikProdi } from '@/src/utils/statistik'

const angka = (nilai: number) => nilai.toLocaleString('id-ID')

// Angka yang masih kosong tidak ditampilkan.
function daftarAngka(prodi: StatistikProdi) {
  return [
    { label: 'Mahasiswa Aktif', nilai: prodi.mahasiswa_aktif ? angka(prodi.mahasiswa_aktif) : null },
    { label: 'Jumlah Lulusan', nilai: prodi.lulusan ? angka(prodi.lulusan) : null },
    { label: 'Dosen', nilai: prodi.dosen ? angka(prodi.dosen) : null },
    { label: 'Tingkat Kepuasan', nilai: prodi.tingkat_kepuasan === null ? null : `${angka(prodi.tingkat_kepuasan)}%` },
  ].filter((s) => s.nilai)
}

export default function StatistikBeranda({ statistik }: { statistik: StatistikProdi[] }) {
  const berisi = statistik.filter((prodi) => daftarAngka(prodi).length > 0)
  const [dipilih, setDipilih] = useState(berisi[0]?.id)
  const prodi = berisi.find((p) => p.id === dipilih) ?? berisi[0]
  if (!prodi) return null

  return (
    <section
      aria-label="Statistik program studi"
      className="bg-[#14181f] bg-[radial-gradient(circle_at_0%_50%,rgb(104_45_174/0.55),transparent_22rem),radial-gradient(circle_at_100%_50%,rgb(161_44_47/0.5),transparent_22rem)] py-14 md:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        {berisi.length > 1 && (
          <div role="group" aria-label="Pilih program studi" className="mb-8 flex flex-wrap justify-center gap-2">
            {berisi.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === prodi.id}
                onClick={() => setDipilih(p.id)}
                className="min-h-11 rounded-full border border-white/30 px-5 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jingga aria-pressed:border-transparent aria-pressed:tombol-ungu"
              >
                {labelProdi(p)}
              </button>
            ))}
          </div>
        )}
        <h2 className={berisi.length > 1 ? 'sr-only' : 'mb-10 text-center text-lg font-semibold text-balance text-white sm:text-xl'}>
          {labelProdi(prodi)}
        </h2>
        <dl aria-live="polite" className="flex flex-wrap justify-center gap-y-10">
          {daftarAngka(prodi).map((s) => (
            <div key={s.label} className="flex w-1/2 flex-col-reverse px-2 text-center lg:w-1/4">
              <dt className="mt-2 text-sm text-slate-300 sm:text-base">{s.label}</dt>
              <dd className="bg-linear-to-r from-jingga to-[#ffd98a] bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">{s.nilai}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
