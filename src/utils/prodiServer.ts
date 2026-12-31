import { cache } from 'react'
import { cookies } from 'next/headers'
import { createClient } from '@/src/utils/supabase/server'
import { COOKIE_PRODI, type ProdiRingkas } from '@/src/utils/prodi'

// Daftar prodi dan prodi yang dipilih di kepala panel admin. aktif null berarti semua prodi.
export const ambilProdi = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('master_prodi')
    .select('id, kode, nama, jenjang')
    .order('kode', { ascending: true })
    .overrideTypes<ProdiRingkas[], { merge: false }>()
  if (error) throw new Error(`Program studi gagal dibaca: ${error.message}`)

  const dipilih = (await cookies()).get(COOKIE_PRODI)?.value
  return { listProdi: data, aktif: data.find((p) => p.id === dipilih) ?? null }
})
