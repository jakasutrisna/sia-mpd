"use client"

import { createContext, useContext, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { COOKIE_PRODI, UNTUK_SEMUA_PRODI, labelProdi, type ProdiRingkas } from '@/src/utils/prodi'

type IsiProdi = { listProdi: ProdiRingkas[]; aktif: ProdiRingkas | null }

const ProdiContext = createContext<IsiProdi>({ listProdi: [], aktif: null })

export default function ProdiProvider({ listProdi, aktif, children }: IsiProdi & { children: React.ReactNode }) {
  return <ProdiContext.Provider value={{ listProdi, aktif }}>{children}</ProdiContext.Provider>
}

export function useProdi() {
  return useContext(ProdiContext)
}

function simpanPilihan(id: string) {
  document.cookie = `${COOKIE_PRODI}=${id}; path=/admin; max-age=${id ? 31536000 : 0}; samesite=lax`
}

// Pilihan di kepala panel: menyaring semua halaman admin dan mengisi prodi di form tambah.
export function PilihProdiAktif() {
  const { listProdi, aktif } = useProdi()
  const router = useRouter()
  const [memuat, mulai] = useTransition()

  return (
    <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
      Program studi
      <select
        value={aktif?.id ?? ''}
        disabled={memuat}
        onChange={(e) => {
          simpanPilihan(e.target.value)
          mulai(() => router.refresh())
        }}
        className="max-w-72 rounded-lg border border-gray-300 bg-white p-2 text-sm font-semibold text-black disabled:opacity-60"
      >
        <option value="">Semua program studi</option>
        {listProdi.map((prodi) => (
          <option key={prodi.id} value={prodi.id}>{labelProdi(prodi)}</option>
        ))}
      </select>
    </label>
  )
}

// Isian prodi untuk semua form admin. Data baru mengikuti prodi yang dipilih di kepala panel.
export function SelectProdi({ awal, denganSemua, className }: { awal?: string; denganSemua?: boolean; className: string }) {
  const { listProdi, aktif } = useProdi()
  const nilaiAwal = awal ?? aktif?.id ?? (listProdi.length === 1 ? listProdi[0].id : '')

  return (
    <select key={nilaiAwal} name="prodi_id" defaultValue={nilaiAwal} required className={className}>
      <option value="" disabled>Pilih program studi</option>
      {denganSemua && <option value={UNTUK_SEMUA_PRODI}>Semua program studi</option>}
      {listProdi.map((prodi) => (
        <option key={prodi.id} value={prodi.id}>{labelProdi(prodi)}</option>
      ))}
    </select>
  )
}

export function NamaProdi({ id }: { id: string | null }) {
  const { listProdi } = useProdi()
  if (!id) return 'Semua'
  const prodi = listProdi.find((p) => p.id === id)
  return prodi ? labelProdi(prodi) : '-'
}
