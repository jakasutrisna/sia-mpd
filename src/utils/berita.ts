export type StatusBerita = 'DRAFT' | 'PUBLISH'

export type Berita = {
  id: string
  slug: string
  judul: string
  kategori: string
  ringkasan: string
  isi: string
  gambar_path: string | null
  status: StatusBerita
  tanggal_publikasi: string // YYYY-MM-DD, tanggal WIB
}

export const BUCKET_GAMBAR = 'berita-gambar'
const EKSTENSI_GAMBAR: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const UKURAN_MAKS_GAMBAR = 5 * 1024 * 1024
export const SYARAT_GAMBAR = 'Gambar harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.'

export function gambarSah(file: File) {
  return file.type in EKSTENSI_GAMBAR && file.size <= UKURAN_MAKS_GAMBAR
}

export function buatPathGambar(file: File) {
  return `${crypto.randomUUID()}.${EKSTENSI_GAMBAR[file.type]}`
}

export function pathGambarSah(path: unknown): path is string {
  return typeof path === 'string' && /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)
}

export const KATEGORI_AWAL = ['Pengumuman', 'Kegiatan', 'Prestasi', 'Akademik']

export function hariIniWIB() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
}

export function formatTanggal(tanggal: string) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(tanggal))
}

export function urlGambar(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_GAMBAR}/${path}`
}

export function sudahTampil(berita: Pick<Berita, 'status' | 'tanggal_publikasi'>) {
  return berita.status === 'PUBLISH' && berita.tanggal_publikasi <= hariIniWIB()
}

// Gabungkan kategori yang sudah dipakai dengan pilihan awal, tanpa duplikat.
export function daftarKategori(terpakai: { kategori: string }[]) {
  return [...new Set([...KATEGORI_AWAL, ...terpakai.map((b) => b.kategori)])].sort((a, b) => a.localeCompare(b, 'id'))
}
