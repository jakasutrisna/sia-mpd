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
  const jabatan_pimpinan = formData.get('jabatan_pimpinan') as string
  const pimpinan_id = (formData.get('pimpinan_id') as string) || null

  const { error } = await supabase
    .from('master_fakultas')
    .insert([{ kode, nama, jabatan_pimpinan, pimpinan_id }])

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
  const jabatan_pimpinan = formData.get('jabatan_pimpinan') as string
  const pimpinan_id = (formData.get('pimpinan_id') as string) || null

  const { error } = await supabase
    .from('master_fakultas')
    .update({ kode, nama, jabatan_pimpinan, pimpinan_id })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin/master/fakultas')
}

// 3. Hapus Fakultas
export async function deleteFakultas(id: string): Promise<{ error?: string }> {
  await wajibBolehUbah()
  const supabase = await createClient()

  const { error } = await supabase
    .from('master_fakultas')
    .delete()
    .eq('id', id)

  if (error) {
    // Dikembalikan, bukan di-throw, karena Next.js menyembunyikan isi error di production.
    if (error.code === '23503') {
      return { error: 'Fakultas ini masih punya program studi. Hapus atau pindahkan dulu program studinya.' }
    }
    return { error: error.message }
  }

  revalidatePath('/admin/master/fakultas')
  return {}
}