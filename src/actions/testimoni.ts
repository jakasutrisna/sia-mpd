'use server'

import { createClient } from '@/src/utils/supabase/server'
import { BUCKET_FOTO_TESTIMONI, type Testimoni } from '@/src/utils/testimoni'
import { revalidatePath } from 'next/cache'

type Hasil = { error?: string }

const TIDAK_BERUBAH = 'Testimoni tidak ditemukan, atau akun Anda tidak punya izin. Diperlukan role ADMIN.'

export async function ubahStatusTestimoni(id: string, status: Testimoni['status']): Promise<Hasil> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('testimoni').update({ status }).eq('id', id).select('id')
  if (error) return { error: error.message }
  if (!data.length) return { error: TIDAK_BERUBAH }

  revalidatePath('/admin/testimoni')
  revalidatePath('/public/testimoni')
  return {}
}

export async function hapusTestimoni(id: string): Promise<Hasil> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('testimoni').delete().eq('id', id).select('foto_path')
  if (error) return { error: error.message }
  if (!data.length) return { error: TIDAK_BERUBAH }

  await supabase.storage.from(BUCKET_FOTO_TESTIMONI).remove([data[0].foto_path])
  revalidatePath('/admin/testimoni')
  revalidatePath('/public/testimoni')
  return {}
}
