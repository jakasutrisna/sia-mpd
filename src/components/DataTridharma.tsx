import { createClient } from '@/src/utils/supabase/server'
import { ambilSemuaMahasiswa } from '@/src/utils/ambilMahasiswa'
import TridharmaClient from '@/src/components/TridharmaClient'
import type { HasilTridharma, Kegiatan, TabelTridharma } from '@/src/utils/tridharma'

// Tampilan yang sama untuk halaman Penelitian dan PKM; datanya dari tabel masing-masing.
export default async function DataTridharma({
  tabel,
  judul,
  keterangan,
  labelJudul,
  simpan,
}: {
  tabel: TabelTridharma
  judul: string
  keterangan: string
  labelJudul: string
  simpan: (formData: FormData) => Promise<HasilTridharma>
}) {
  const supabase = await createClient()

  // Nama relasi ditulis lengkap karena dosen terhubung lewat ketua dan juga lewat anggota.
  const kolom =
    `id, jenis, judul, tahun, prodi_id, dosen_id, ketua:dosen!${tabel}_dosen_id_fkey(nama), ` +
    (tabel === 'pkm' ? 'ketua_mahasiswa_id, ketua_mahasiswa:mahasiswa!pkm_ketua_mahasiswa_id_fkey(nama, nim), ' : '') +
    `anggota:${tabel}_anggota(id, dosen_id, mahasiswa_id, dosen(nama), mahasiswa(nama, nim))`

  const [kegiatan, dosen, mahasiswa] = await Promise.all([
    supabase
      .from(tabel)
      .select(kolom)
      .order('created_at', { ascending: false })
      .order('urutan', { referencedTable: 'anggota', ascending: true })
      .overrideTypes<Kegiatan[], { merge: false }>(),
    supabase.from('dosen').select('id, nama').order('nama', { ascending: true }),
    ambilSemuaMahasiswa(supabase),
  ])

  const error = kegiatan.error ?? dosen.error ?? mahasiswa.error

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold">{judul}</h1>
        <p className="text-sm text-gray-600">{keterangan}</p>
      </div>

      {error ? (
        <p className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-sm">
          {judul} gagal dibaca: {error.message}
        </p>
      ) : (
        <TridharmaClient
          tabel={tabel}
          labelJudul={labelJudul}
          listKegiatan={kegiatan.data || []}
          listDosen={dosen.data || []}
          listMahasiswa={mahasiswa.data}
          simpan={simpan}
        />
      )}
    </div>
  )
}
