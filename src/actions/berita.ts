'use server'

import { createClient } from '@/src/utils/supabase/server'
import { BUCKET_GAMBAR, daftarKategori, rapikanKategori, type Berita } from '@/src/utils/berita'
import { fotoIsi, isiKosong } from '@/src/utils/isiBerita'
import { UNTUK_SEMUA_PRODI } from '@/src/utils/prodi'
import { revalidatePath } from 'next/cache'

// Pesan dikembalikan, bukan dilempar, karena Next.js menyembunyikan isi error di mode produksi.
type Hasil = { error?: string }

const TANPA_IZIN = 'Akun Anda tidak punya izin mengelola berita. Diperlukan role ADMIN.'

function teks(formData: FormData, nama: string) {
  return String(formData.get(nama) ?? '').trim()
}

function buatSlug(judul: string) {
  const slug = judul
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '')
  return slug || 'berita'
}

type GambarBerita = Pick<Berita, 'gambar_path' | 'isi'>

function semuaGambar({ gambar_path, isi }: GambarBerita) {
  return [...(gambar_path ? [gambar_path] : []), ...fotoIsi(isi)]
}

// Dipanggil setelah perubahan tersimpan. Foto yang isinya disalin ke berita lain tetap dipertahankan.
async function hapusGambarTakTerpakai(lama: GambarBerita, baru?: GambarBerita) {
  const masihDipakai = new Set(baru ? semuaGambar(baru) : [])
  const calon = semuaGambar(lama).filter((path) => !masihDipakai.has(path))
  if (!calon.length) return

  const supabase = await createClient()
  const { data: lain, error } = await supabase.from('berita').select('gambar_path, isi')
  if (error) return
  const dipakaiLain = new Set((lain as GambarBerita[]).flatMap(semuaGambar))
  const hapus = calon.filter((path) => !dipakaiLain.has(path))
  if (hapus.length) await supabase.storage.from(BUCKET_GAMBAR).remove(hapus)
}

export async function simpanBerita(formData: FormData): Promise<Hasil> {
  const supabase = await createClient()

  const id = teks(formData, 'id')
  const prodi = teks(formData, 'prodi_id')
  const data = {
    judul: teks(formData, 'judul'),
    ringkasan: teks(formData, 'ringkasan'),
    isi: teks(formData, 'isi').replace(/\r\n/g, '\n'),
    status: teks(formData, 'status'),
    tanggal_publikasi: teks(formData, 'tanggal_publikasi'),
    gambar_path: teks(formData, 'gambar_path') || null,
    prodi_id: prodi === UNTUK_SEMUA_PRODI ? null : prodi,
  }

  const { data: terpakai } = await supabase.from('berita').select('daftar_kategori')
  const daftar_kategori = rapikanKategori(formData.getAll('kategori').map(String), daftarKategori(terpakai ?? []))

  if (!data.judul || !daftar_kategori.length || isiKosong(data.isi)) return { error: 'Judul, kategori, dan isi berita wajib diisi.' }
  if (!prodi) return { error: 'Program studi wajib dipilih.' }
  if (!['DRAFT', 'PUBLISH'].includes(data.status)) return { error: 'Status berita tidak dikenal.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggal_publikasi)) return { error: 'Tanggal publikasi wajib diisi.' }

  if (id) {
    const { data: lama } = await supabase.from('berita').select('gambar_path, isi').eq('id', id).maybeSingle()
    // Alamat (slug) sengaja tidak ikut berubah supaya tautan yang sudah dibagikan tetap berlaku.
    const { data: baris, error } = await supabase.from('berita').update({ ...data, daftar_kategori }).eq('id', id).select('id')
    if (error) return { error: error.code === '42501' ? TANPA_IZIN : error.message }
    if (!baris.length) return { error: `Berita tidak ditemukan, atau: ${TANPA_IZIN}` }

    if (lama) await hapusGambarTakTerpakai(lama, data)
  } else {
    const slug = buatSlug(data.judul)
    let { error } = await supabase.from('berita').insert({ ...data, daftar_kategori, slug })
    if (error?.code === '23505') {
      ;({ error } = await supabase
        .from('berita')
        .insert({ ...data, daftar_kategori, slug: `${slug}-${crypto.randomUUID().slice(0, 6)}` }))
    }
    if (error) return { error: error.code === '42501' ? TANPA_IZIN : error.message }
  }

  revalidatePath('/admin/berita')
  revalidatePath('/public/berita', 'layout')
  return {}
}

export async function hapusBerita(id: string): Promise<Hasil> {
  const supabase = await createClient()

  const { data: baris, error } = await supabase.from('berita').delete().eq('id', id).select('gambar_path, isi')
  if (error) return { error: error.message }
  if (!baris.length) return { error: `Berita tidak ditemukan, atau: ${TANPA_IZIN}` }

  await hapusGambarTakTerpakai(baris[0])

  revalidatePath('/admin/berita')
  revalidatePath('/public/berita', 'layout')
  return {}
}
