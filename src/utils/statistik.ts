import type { SupabaseClient } from '@supabase/supabase-js'
import type { ProdiRingkas } from '@/src/utils/prodi'

export type StatistikProdi = ProdiRingkas & {
  mahasiswa_aktif: number
  lulusan: number
  dosen: number
  tingkat_kepuasan: number | null
}

// Dihitung database per prodi: mahasiswa menurut statusnya di Data Mahasiswa, dosen dari Data Dosen,
// dan tingkat kepuasan dari menu Program Studi. Bisa dibaca pengunjung tanpa login.
export async function ambilStatistikProdi(supabase: SupabaseClient): Promise<StatistikProdi[]> {
  const { data, error } = await supabase.rpc('statistik_prodi')
  if (error) {
    console.error('Statistik prodi gagal dibaca:', error.message)
    return []
  }
  return data
}
