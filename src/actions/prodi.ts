'use server'

import { createClient } from '@/src/utils/supabase/server'
import { wajibBolehUbah } from '@/src/utils/peranServer'
import { revalidatePath } from 'next/cache'

// Pesan dikembalikan, bukan di-throw, karena Next.js menyembunyikan isi error di production.
export type HasilProdi = { error?: string }

function bacaForm(formData: FormData) {
  const teks = (nama: string) => String(formData.get(nama) ?? '').trim()
  return {
    kode: teks('kode').toUpperCase(),
    nama: teks('nama'),
    jenjang: teks('jenjang'),
    fakultas_id: teks('fakultas_id'),
    kaprodi_id: teks('kaprodi_id') || null,
    tingkat_kepuasan: teks('tingkat_kepuasan') ? Number(teks('tingkat_kepuasan')) : null,
  }
}

function periksa(data: ReturnType<typeof bacaForm>) {
  if (!data.kode || !data.nama || !data.jenjang || !data.fakultas_id) {
    return 'Kode, nama, jenjang, dan fakultas wajib diisi.'
  }
  const kepuasan = data.tingkat_kepuasan
  if (kepuasan !== null && !(kepuasan >= 0 && kepuasan <= 100)) return 'Tingkat kepuasan diisi angka 0 sampai 100.'
}

function pesanError(error: { code?: string; message: string }, kode?: string) {
  if (error.code === '23505') return `Kode ${kode} sudah dipakai program studi lain.`
  return error.message
}

// 1. Tambah Program Studi
export async function addProdi(formData: FormData): Promise<HasilProdi> {
  await wajibBolehUbah()
  const data = bacaForm(formData)
  const salah = periksa(data)
  if (salah) return { error: salah }

  const supabase = await createClient()
  const { error } = await supabase.from('master_prodi').insert([data])
  if (error) return { error: pesanError(error, data.kode) }

  revalidatePath('/admin', 'layout') // daftar prodi juga ada di kepala panel
  revalidatePath('/')
  return {}
}

// 2. Update Program Studi
export async function updateProdi(formData: FormData): Promise<HasilProdi> {
  await wajibBolehUbah()
  const id = String(formData.get('id') ?? '')
  const data = bacaForm(formData)
  const salah = periksa(data)
  if (salah) return { error: salah }

  const supabase = await createClient()
  const { error } = await supabase.from('master_prodi').update(data).eq('id', id)
  if (error) return { error: pesanError(error, data.kode) }

  revalidatePath('/admin', 'layout') // daftar prodi juga ada di kepala panel
  revalidatePath('/')
  return {}
}

// 3. Hapus Program Studi
export async function deleteProdi(id: string): Promise<HasilProdi> {
  await wajibBolehUbah()
  const supabase = await createClient()
  const { error } = await supabase.from('master_prodi').delete().eq('id', id)
  if (error) {
    if (error.code === '23503') {
      return { error: 'Program studi ini masih punya data, misalnya dosen atau mahasiswa, jadi tidak bisa dihapus.' }
    }
    return { error: error.message }
  }

  revalidatePath('/admin', 'layout') // daftar prodi juga ada di kepala panel
  revalidatePath('/')
  return {}
}
