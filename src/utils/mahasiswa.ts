// Sama dengan batasan kolom status di database. AKTIF dan LULUS dihitung di statistik beranda.
export const STATUS_MAHASISWA = {
  AKTIF: 'Aktif',
  CUTI: 'Cuti',
  LULUS: 'Lulus',
  KELUAR: 'Keluar',
} as const

export type StatusMahasiswa = keyof typeof STATUS_MAHASISWA

export interface Mahasiswa {
  id: string
  nim: string
  nama: string
  angkatan: number
  email: string | null
  status: StatusMahasiswa
  prodi_id: string | null
  prodi: { nama: string } | null
}
