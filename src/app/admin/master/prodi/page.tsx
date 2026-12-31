import { createClient } from '@/src/utils/supabase/server'
import ProdiClient, { type Prodi } from '@/src/components/ProdiClient'

export default async function ProdiPage() {
  const supabase = await createClient()

  const [prodi, fakultas, dosen] = await Promise.all([
    // Relasi ditulis lengkap karena dosen terhubung sebagai kaprodi dan juga lewat prodi asalnya
    supabase
      .from('master_prodi')
      .select('id, kode, nama, jenjang, tingkat_kepuasan, fakultas_id, kaprodi_id, fakultas:master_fakultas(nama), kaprodi:dosen!master_prodi_kaprodi_id_fkey(nama)')
      .order('kode', { ascending: true })
      .overrideTypes<Prodi[], { merge: false }>(),
    supabase.from('master_fakultas').select('id, kode, nama').order('kode', { ascending: true }),
    supabase.from('dosen').select('id, nama').order('nama', { ascending: true }),
  ])

  const error = prodi.error ?? fakultas.error ?? dosen.error

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold text-black">Master Data Program Studi</h1>
        <p className="text-sm text-gray-600">
          Program studi di tiap fakultas. Kaprodi dipilih dari Data Dosen, dan tingkat kepuasan tampil di
          halaman depan bila diisi.
        </p>
      </div>

      {error ? (
        <p className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-sm">
          Data program studi gagal dibaca: {error.message}
        </p>
      ) : (
        <ProdiClient
          listProdi={prodi.data || []}
          listFakultas={fakultas.data || []}
          listDosen={dosen.data || []}
        />
      )}
    </div>
  )
}
