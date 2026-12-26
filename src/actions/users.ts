'use server'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@/src/utils/supabase/server'
import { bolehUbahData, SEMUA_PERAN, type Peran } from '@/src/utils/peran'
import { ambilAkun } from '@/src/utils/peranServer'
import { revalidatePath } from 'next/cache'

// Pesan dikembalikan, bukan dilempar, karena Next.js menyembunyikan isi error di mode produksi.
type Hasil = { error?: string; info?: string }

const TANPA_IZIN = 'Hanya ADMIN yang boleh mengelola user.'

/**
 * Membuat akun login baru beserta perannya. Kalau emailnya sudah punya akun login
 * tetapi belum punya peran, akun itu yang diberi peran.
 */
export async function createUser(formData: FormData): Promise<Hasil> {
  const { peran } = await ambilAkun()
  if (!bolehUbahData(peran)) return { error: TANPA_IZIN }

  const email = (formData.get('email') as string).trim().toLowerCase()
  const password = formData.get('password') as string
  const nama = (formData.get('nama') as string).trim()
  const role = formData.get('role') as Peran
  if (!SEMUA_PERAN.includes(role)) return { error: 'Role tidak dikenal.' }

  // Pendaftaran memakai klien tanpa cookie supaya sesi ADMIN tidak tergantikan sesi akun baru.
  const pendaftar = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  )
  const { data, error: authError } = await pendaftar.auth.signUp({ email, password })

  // Supabase menandai email yang sudah terdaftar dengan salah satu dari dua cara ini,
  // tergantung pengaturan konfirmasi email.
  const sudahAda = authError?.code === 'user_already_exists' || data.user?.identities?.length === 0
  if (authError && !sudahAda) return { error: authError.message }

  const supabase = await createClient()
  const { error } = sudahAda
    ? await supabase.rpc('beri_peran_akun', { p_email: email, p_nama: nama, p_role: role })
    : await supabase.from('profiles').insert({ id: data.user!.id, email, nama, role })

  if (error?.code === '23505') return { error: 'Email ini sudah ada di daftar user.' }
  if (error?.code === '42501') return { error: TANPA_IZIN }
  if (error) return { error: error.message }

  revalidatePath('/admin/users')
  if (sudahAda) return { info: 'Email ini sudah punya akun login, jadi akun itu yang diberi role. Password lamanya tetap berlaku.' }
  if (!data.session) return { info: 'Akun dibuat. Pemilik email perlu membuka tautan konfirmasi di emailnya sebelum bisa login.' }
  return {}
}

/** Mengganti peran akun lain. Peran sendiri tidak bisa diganti supaya selalu ada ADMIN. */
export async function updateRole(userId: string, role: Peran): Promise<Hasil> {
  if (!SEMUA_PERAN.includes(role)) return { error: 'Role tidak dikenal.' }

  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', userId).select('id')
  if (error) return { error: error.message }
  if (!data.length) return { error: `Role tidak berubah. ${TANPA_IZIN} Role akun sendiri tidak bisa diganti.` }

  revalidatePath('/admin/users')
  return {}
}

/** Mencabut akses: profilnya dihapus, akun loginnya tetap ada tetapi tanpa peran. */
export async function deleteUser(userId: string): Promise<Hasil> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').delete().eq('id', userId).select('id')
  if (error) return { error: error.message }
  if (!data.length) return { error: `User tidak terhapus. ${TANPA_IZIN} Akun sendiri tidak bisa dihapus.` }

  revalidatePath('/admin/users')
  return {}
}
