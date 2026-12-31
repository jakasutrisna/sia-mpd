import type { SupabaseClient } from '@supabase/supabase-js'

export type Testimoni = {
  id: string
  created_at: string
  nama: string
  tahun_lulus: number
  jabatan: string
  perusahaan: string
  isi: string
  foto_path: string
  prodi_id: string
  status: 'MENUNGGU' | 'TAMPIL'
}

export const BUCKET_FOTO_TESTIMONI = 'testimoni-foto'
export const MAKS_ISI_TESTIMONI = 1000

// Bucket fotonya tidak publik, jadi foto dibuka lewat alamat sementara yang berlaku satu jam.
export async function urlFotoTestimoni(supabase: SupabaseClient, daftar: Pick<Testimoni, 'foto_path'>[]) {
  const url = new Map<string, string>()
  if (!daftar.length) return url
  const { data } = await supabase.storage
    .from(BUCKET_FOTO_TESTIMONI)
    .createSignedUrls(daftar.map((t) => t.foto_path), 3600)
  for (const foto of data ?? []) {
    if (foto.path && foto.signedUrl) url.set(foto.path, foto.signedUrl)
  }
  return url
}
