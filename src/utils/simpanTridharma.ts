import { createClient } from '@/src/utils/supabase/server'
import { wajibBolehUbah } from '@/src/utils/peranServer'
import {
  PILIHAN_JENIS,
  diketuaiMahasiswa,
  sebutanDosen,
  type HasilTridharma,
  type TabelTridharma,
} from '@/src/utils/tridharma'
import { revalidatePath } from 'next/cache'

// Dipakai bersama oleh server action Penelitian dan PKM. Tanpa id berarti data baru.
export async function simpanTridharma(tabel: TabelTridharma, formData: FormData): Promise<HasilTridharma> {
  await wajibBolehUbah()
  const teks = (nama: string) => String(formData.get(nama) ?? '').trim()
  const semua = (nama: string) => formData.getAll(nama).map((isi) => String(isi).trim())

  const jenis = teks('jenis')
  const judul = teks('judul')
  const tahun = Number(teks('tahun'))
  const ketua = teks('dosen_id')
  const prodi = teks('prodi_id')
  if (!PILIHAN_JENIS[tabel].some((p) => p.jenis === jenis)) return { error: 'Jenis wajib dipilih.' }
  if (!prodi) return { error: 'Program studi wajib dipilih.' }
  if (!judul || !ketua || !Number.isInteger(tahun) || tahun < 1900 || tahun > 2100) {
    return { error: `Judul, ${sebutanDosen(jenis).toLowerCase()}, dan tahun wajib diisi dengan benar.` }
  }

  const ketuaMahasiswa = diketuaiMahasiswa(tabel, jenis) ? teks('ketua_mahasiswa_id') : ''
  if (diketuaiMahasiswa(tabel, jenis) && !ketuaMahasiswa) return { error: 'Ketua wajib dipilih dari data mahasiswa.' }

  // Baris anggota yang dibiarkan kosong diabaikan.
  const dosen = semua('anggota_dosen').filter(Boolean)
  const mahasiswa = semua('anggota_mahasiswa').filter(Boolean)

  if (jenis === 'MAHASISWA' && !ketuaMahasiswa && mahasiswa.length === 0) {
    return { error: 'Kegiatan mahasiswa perlu minimal satu anggota mahasiswa.' }
  }
  if (dosen.includes(ketua)) return { error: `${sebutanDosen(jenis)} tidak perlu dipilih lagi sebagai anggota.` }
  if (ketuaMahasiswa && mahasiswa.includes(ketuaMahasiswa)) {
    return { error: 'Ketua tidak perlu dipilih lagi sebagai anggota.' }
  }
  if (new Set(dosen).size < dosen.length) return { error: 'Ada dosen yang dipilih lebih dari sekali.' }
  if (new Set(mahasiswa).size < mahasiswa.length) return { error: 'Ada mahasiswa yang dipilih lebih dari sekali.' }

  const supabase = await createClient()
  const { error } = await supabase.rpc(`simpan_${tabel}`, {
    p_id: teks('id') || null,
    p_jenis: jenis,
    p_judul: judul,
    p_tahun: tahun,
    p_ketua: ketua,
    p_prodi: prodi,
    p_anggota: [...dosen.map((dosen_id) => ({ dosen_id })), ...mahasiswa.map((mahasiswa_id) => ({ mahasiswa_id }))],
    ...(ketuaMahasiswa && { p_ketua_mahasiswa: ketuaMahasiswa }),
  })
  if (error) return { error: error.message }

  revalidatePath(`/admin/${tabel}`)
  revalidatePath('/admin')
  return {}
}
