"use client"

import { useEffect } from 'react'
import { createClient } from '@/src/utils/supabase/client'
import { hariIniWIB } from '@/src/utils/berita'

const KUNCI = 'berita-dibaca'

// Hitung satu pembaca per berita per hari untuk tiap browser, supaya memuat ulang tidak menambah angka.
// Dijalankan di browser agar perayap dan prefetch tidak ikut terhitung.
export default function CatatBaca({ slug }: { slug: string }) {
  useEffect(() => {
    const hariIni = hariIniWIB()
    try {
      const simpanan = JSON.parse(localStorage.getItem(KUNCI) ?? 'null')
      const dibaca: string[] = simpanan?.tanggal === hariIni ? simpanan.slug : []
      if (dibaca.includes(slug)) return
      localStorage.setItem(KUNCI, JSON.stringify({ tanggal: hariIni, slug: [...dibaca, slug] }))
    } catch {
      return // penyimpanan browser diblokir: lebih baik tidak dihitung daripada terhitung berulang
    }
    // Gagal mencatat tidak boleh mengganggu pembaca
    createClient().rpc('catat_baca_berita', { p_slug: slug }).then(() => {}, () => {})
  }, [slug])

  return null
}
