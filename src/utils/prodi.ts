// Sama dengan enum jenjang_prodi di database.
export const SEMUA_JENJANG = ['D3', 'D4', 'S1', 'S2', 'S3', 'PROFESI'] as const

export type Jenjang = (typeof SEMUA_JENJANG)[number]

export type ProdiRingkas = { id: string; kode: string; nama: string; jenjang: Jenjang }

export function namaJenjang(jenjang: Jenjang) {
  return jenjang === 'PROFESI' ? 'Profesi' : jenjang
}

export function labelProdi(prodi: Pick<ProdiRingkas, 'nama' | 'jenjang'>) {
  return `${prodi.nama} (${namaJenjang(prodi.jenjang)})`
}

// Prodi yang sedang dipilih di panel admin, disimpan per browser.
export const COOKIE_PRODI = 'prodi_aktif'

// Nilai pilihan untuk berita yang berlaku di semua prodi. Di database prodi_id-nya kosong.
export const UNTUK_SEMUA_PRODI = 'SEMUA'
