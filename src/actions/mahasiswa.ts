'use server'

import { createClient } from '@/src/utils/supabase/server'
import { wajibBolehUbah } from '@/src/utils/peranServer'
import { STATUS_MAHASISWA } from '@/src/utils/mahasiswa'
import { revalidatePath } from 'next/cache'

// Pesan dikembalikan, bukan di-throw, karena Next.js menyembunyikan isi error di production.
export type HasilMahasiswa = { error?: string }

// Tanpa id berarti mahasiswa baru.
export async function simpanMahasiswa(formData: FormData): Promise<HasilMahasiswa> {
  await wajibBolehUbah()
  const teks = (nama: string) => String(formData.get(nama) ?? '').trim()
  const id = teks('id')
  const data = {
    nim: teks('nim'),
    nama: teks('nama'),
    angkatan: Number(teks('angkatan')),
    prodi_id: teks('prodi_id'),
    email: teks('email') || null,
    status: teks('status'),
  }
  if (!data.nim || !data.nama || !data.prodi_id) return { error: 'NIM, nama, dan program studi wajib diisi.' }
  if (!Object.hasOwn(STATUS_MAHASISWA, data.status)) return { error: 'Status mahasiswa wajib dipilih.' }
  if (!Number.isInteger(data.angkatan) || data.angkatan < 1900 || data.angkatan > 2100) {
    return { error: 'Angkatan diisi dengan tahun masuk, misalnya 2025.' }
  }

  const supabase = await createClient()
  const { error } = id
    ? await supabase.from('mahasiswa').update(data).eq('id', id)
    : await supabase.from('mahasiswa').insert([data])
  if (error) {
    return { error: error.code === '23505' ? `NIM ${data.nim} sudah dipakai mahasiswa lain.` : error.message }
  }

  revalidatePath('/admin/mahasiswa')
  revalidatePath('/')
  return {}
}

export async function deleteMahasiswa(id: string): Promise<HasilMahasiswa> {
  await wajibBolehUbah()
  const supabase = await createClient()
  const { error } = await supabase.from('mahasiswa').delete().eq('id', id)
  if (error) {
    if (error.code === '23503') {
      return { error: 'Mahasiswa ini masih tercatat di penelitian atau PKM, jadi tidak bisa dihapus.' }
    }
    return { error: error.message }
  }

  revalidatePath('/admin/mahasiswa')
  revalidatePath('/')
  return {}
}
