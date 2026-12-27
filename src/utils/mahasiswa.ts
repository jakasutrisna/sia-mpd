export interface Mahasiswa {
  id: string
  nim: string
  nama: string
  angkatan: number
  email: string | null
  prodi_id: string | null
  prodi: { nama: string } | null
}
