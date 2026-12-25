// Urutkan berdasarkan kolom urutan. Dosen yang belum punya urutan tetap di belakang
// dengan susunan semula dari query.
export function urutkanDosen<T extends { urutan?: number | null }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.urutan ?? Number.MAX_SAFE_INTEGER) - (b.urutan ?? Number.MAX_SAFE_INTEGER))
}
