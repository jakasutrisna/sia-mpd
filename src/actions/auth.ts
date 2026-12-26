'use server'

import { createClient } from '@/src/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

// Dipakai saat sesi berakhir karena tidak ada aktivitas: pengguna diminta login kembali.
export async function logoutSesiBerakhir() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}