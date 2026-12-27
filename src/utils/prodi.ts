// Sama dengan enum jenjang_prodi di database.
export const SEMUA_JENJANG = ['D3', 'D4', 'S1', 'S2', 'S3', 'PROFESI'] as const

export type Jenjang = (typeof SEMUA_JENJANG)[number]
