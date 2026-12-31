import type { createClient } from '@/src/utils/supabase/server'
import type { Mahasiswa } from '@/src/utils/mahasiswa'

const PER_AMBIL = 1000

// Supabase membatasi 1000 baris per permintaan, jadi diambil bertahap sampai habis.
export async function ambilSemuaMahasiswa(supabase: Awaited<ReturnType<typeof createClient>>) {
  const semua: Mahasiswa[] = []
  for (let awal = 0; ; awal += PER_AMBIL) {
    const { data, error } = await supabase
      .from('mahasiswa')
      .select('id, nim, nama, angkatan, email, status, prodi_id, prodi:master_prodi(nama)')
      .order('nama', { ascending: true })
      .order('id', { ascending: true })
      .range(awal, awal + PER_AMBIL - 1)
      .overrideTypes<Mahasiswa[], { merge: false }>()
    if (error) return { data: [], error }
    semua.push(...data)
    if (data.length < PER_AMBIL) return { data: semua, error: null }
  }
}
