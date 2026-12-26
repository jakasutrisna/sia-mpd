export type Peran = 'ADMIN' | 'OPERATOR' | 'DOSEN'

export const SEMUA_PERAN: Peran[] = ['DOSEN', 'OPERATOR', 'ADMIN']

// Sementara hanya ADMIN yang boleh mengubah data. Kalau aturan ini diubah, ubah juga
// fungsi private.boleh_ubah_data() di database, karena di sanalah akses benar-benar dibatasi.
export function bolehUbahData(peran: Peran | null) {
  return peran === 'ADMIN'
}
