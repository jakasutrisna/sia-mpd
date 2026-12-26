import { cache } from 'react'
import { createClient } from '@/src/utils/supabase/server'
import { bolehUbahData, type Peran } from '@/src/utils/peran'

// cache: layout dan halaman dalam satu permintaan cukup bertanya sekali ke database.
export const ambilAkun = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, peran: null }

  const { data, error } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (error) throw new Error(`Peran akun gagal dibaca: ${error.message}`)
  return { user, peran: (data?.role ?? null) as Peran | null }
})

// Dipanggil di awal server action. Tanpa ini, perubahan yang ditolak database
// bisa terlihat berhasil karena update/delete hanya mengenai nol baris.
export async function wajibBolehUbah() {
  const { peran } = await ambilAkun()
  if (!bolehUbahData(peran)) throw new Error('Hanya ADMIN yang boleh mengubah data.')
}
