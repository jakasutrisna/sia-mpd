export type TabelTridharma = 'penelitian' | 'pkm'

// Sama dengan batasan kolom jenis di database.
export type JenisTridharma = 'DOSEN' | 'MAHASISWA'

export const PILIHAN_JENIS: Record<TabelTridharma, { jenis: JenisTridharma; label: string }[]> = {
  penelitian: [
    { jenis: 'DOSEN', label: 'Penelitian dosen' },
    { jenis: 'MAHASISWA', label: 'Penelitian/skripsi mahasiswa' },
  ],
  pkm: [
    { jenis: 'DOSEN', label: 'PKM dosen' },
    { jenis: 'MAHASISWA', label: 'PKM mahasiswa' },
  ],
}

// Dosen utama pada kegiatan mahasiswa adalah pembimbing, pada kegiatan dosen ketua.
export function sebutanDosen(jenis: string) {
  return jenis === 'MAHASISWA' ? 'Pembimbing' : 'Ketua'
}

// Hanya PKM mahasiswa yang ketuanya mahasiswa. Aturan yang sama ada di tabel pkm.
export function diketuaiMahasiswa(tabel: TabelTridharma, jenis: string) {
  return tabel === 'pkm' && jenis === 'MAHASISWA'
}

export interface AnggotaTridharma {
  id: string
  dosen_id: string | null
  mahasiswa_id: string | null
  dosen: { nama: string } | null
  mahasiswa: { nama: string; nim: string } | null
}

export interface Kegiatan {
  id: string
  jenis: JenisTridharma
  judul: string
  tahun: number
  prodi_id: string
  dosen_id: string | null
  ketua: { nama: string } | null
  // Hanya ada di PKM
  ketua_mahasiswa_id?: string | null
  ketua_mahasiswa?: { nama: string; nim: string } | null
  anggota: AnggotaTridharma[]
}

// Pesan dikembalikan, bukan di-throw, karena Next.js menyembunyikan isi error di production.
export type HasilTridharma = { error?: string }
