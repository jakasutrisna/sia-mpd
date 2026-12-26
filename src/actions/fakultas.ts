'use server'

import { createClient } from '@/src/utils/supabase/server'
import { wajibBolehUbah } from '@/src/utils/peranServer'
import { revalidatePath } from 'next/cache'

// 1. Tambah Fakultas
export async function addFakultas(formData: FormData) {
  await wajibBolehUbah()
  const supabase = await createClient()

  const kode = (formData.get('kode') as string).toUpperCase().trim()
  const nama = (formData.get('nama') as string).trim()

  const { error } = await supabase
    .from('master_fakultas')
    .insert([{ kode, nama }])

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/master/fakultas')
}

// 2. Update Fakultas
export async function updateFakultas(formData: FormData) {
  await wajibBolehUbah()
  const supabase = await createClient()

  const id = formData.get('id') as string
  const kode = (formData.get('kode') as string).toUpperCase().trim()
  const nama = (formData.get('nama') as string).trim()

  const { error } = await supabase
    .from('master_fakultas')
    .update({ kode, nama })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/master/fakultas')
}

// 3. Hapus Fakultas
export async function deleteFakultas(id: string) {
  await wajibBolehUbah()
  const supabase = await createClient()

  const { error } = await supabase
    .from('master_fakultas')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/master/fakultas')
}