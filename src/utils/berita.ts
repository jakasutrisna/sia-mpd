export type StatusBerita = 'DRAFT' | 'PUBLISH'

export type Berita = {
  id: string
  slug: string
  judul: string
  daftar_kategori: string[] // minimal satu; kolom kategori yang lama diisi database dengan yang pertama
  ringkasan: string
  isi: string
  gambar_path: string | null
  prodi_id: string | null // kosong berarti untuk semua prodi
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

type PunyaKategori = Pick<Berita, 'daftar_kategori'>

// Gabungkan kategori yang sudah dipakai dengan pilihan awal, tanpa duplikat.
export function daftarKategori(terpakai: PunyaKategori[]) {
  const semua = [...KATEGORI_AWAL, ...terpakai.flatMap((b) => b.daftar_kategori)]
  return [...new Set(semua)].sort((a, b) => a.localeCompare(b, 'id'))
}

// Kategori yang dipakai beserta jumlah beritanya. Berita berkategori ganda dihitung di tiap kategorinya.
export function hitungKategori(terpakai: PunyaKategori[]): [string, number][] {
  const jumlah = new Map<string, number>()
  for (const nama of terpakai.flatMap((b) => b.daftar_kategori)) jumlah.set(nama, (jumlah.get(nama) ?? 0) + 1)
  return [...jumlah].sort(([a], [b]) => a.localeCompare(b, 'id'))
}

// Rapikan pilihan kategori: buang yang kosong dan ganda. "kegiatan" dan "Kegiatan" dianggap sama,
// dan ejaan yang sudah dikenal yang dipakai.
export function rapikanKategori(pilihan: string[], dikenal: string[]) {
  const hasil = new Map<string, string>()
  for (const mentah of pilihan) {
    const nama = mentah.trim().replace(/\s+/g, ' ')
    const kunci = nama.toLowerCase()
    if (nama && !hasil.has(kunci)) hasil.set(kunci, dikenal.find((k) => k.toLowerCase() === kunci) ?? nama)
  }
  return [...hasil.values()]
}
