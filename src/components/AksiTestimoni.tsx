"use client"

import { useTransition } from 'react'
import { hapusTestimoni, ubahStatusTestimoni } from '@/src/actions/testimoni'
import type { Testimoni } from '@/src/utils/testimoni'

export default function AksiTestimoni({ testimoni }: { testimoni: Pick<Testimoni, 'id' | 'nama' | 'status'> }) {
  const [memproses, mulai] = useTransition()
  const { id, nama, status } = testimoni

  const jalankan = (aksi: () => Promise<{ error?: string }>) =>
    mulai(async () => {
      const { error } = await aksi()
      if (error) alert(error)
    })

  const handleHapus = () => {
    if (confirm(`Hapus testimoni ${nama}? Testimoni dan fotonya tidak bisa dikembalikan.`)) jalankan(() => hapusTestimoni(id))
  }

  return (
    <div className="mt-5 flex gap-2 border-t border-gray-200 pt-4">
      {status === 'MENUNGGU' ? (
        <button
          type="button"
          onClick={() => jalankan(() => ubahStatusTestimoni(id, 'TAMPIL'))}
          disabled={memproses}
          aria-label={`Setujui testimoni ${nama}`}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Setujui
        </button>
      ) : (
        <button
          type="button"
          onClick={() => jalankan(() => ubahStatusTestimoni(id, 'MENUNGGU'))}
          disabled={memproses}
          aria-label={`Sembunyikan testimoni ${nama}`}
          className="rounded bg-gray-200 px-4 py-2 text-sm font-semibold text-black hover:bg-gray-300 disabled:opacity-50"
        >
          Sembunyikan
        </button>
      )}
      <button
        type="button"
        onClick={handleHapus}
        disabled={memproses}
        aria-label={`Hapus testimoni ${nama}`}
        className="rounded bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
      >
        Hapus
      </button>
    </div>
  )
}
