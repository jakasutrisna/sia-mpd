'use server'

import { createClient } from '@/src/utils/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * Memuat/Menambah akun user baru ke Supabase Auth & Tabel Profiles
 */
export async function createUser(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const nama = formData.get('nama') as string
  const role = formData.get('role') as 'ADMIN' | 'OPERATOR' | 'DOSEN'

  // 1. Buat akun baru di Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) {
    throw new Error(authError.message)
  }

  // 2. Simpan profil tambahan (Nama & Role) ke tabel `profiles`
  if (authData.user) {
    const { error: profileError } = await supabase.from('profiles').insert([
      {
        id: authData.user.id,
        email,
        nama,
        role,
      },
    ])

    if (profileError) {
      throw new Error(profileError.message)
    }
  }

  // Refresh data di halaman manajemen user
  revalidatePath('/admin/users')
}

/**
 * Menghapus data profile user dari database
 */
export async function deleteUser(userId: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('profiles').delete().eq('id', userId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/users')
}