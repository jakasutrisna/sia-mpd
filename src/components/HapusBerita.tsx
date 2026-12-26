"use client"

import { useTransition } from 'react'
import { hapusBerita } from '@/src/actions/berita'

export default function HapusBerita({ id, judul }: { id: string; judul: string }) {
  const [menghapus, mulai] = useTransition()

  const handleHapus = () => {
    if (!confirm(`Hapus berita "${judul}"? Berita yang dihapus tidak bisa dikembalikan.`)) return
    mulai(async () => {
      const { error } = await hapusBerita(id)
      if (error) alert(error)
    })
  }

  return (
    <button
      type="button"
      onClick={handleHapus}
      disabled={menghapus}
      aria-label={`Hapus ${judul}`}
      className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-rose-700 disabled:opacity-50"
    >
      {menghapus ? 'Menghapus...' : 'Hapus'}
    </button>
  )
}
