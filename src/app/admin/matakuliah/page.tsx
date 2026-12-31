import { createClient } from '@/src/utils/supabase/server'
import { ambilProdi } from '@/src/utils/prodiServer'

interface MataKuliah {
  id: string | number
  kode: string
  nama: string
  sks: number | null
}

export default async function MataKuliahPage() {
  const supabase = await createClient()

  // Prodi mata kuliah mengikuti kurikulumnya
  const { aktif } = await ambilProdi()
  const query = aktif
    ? supabase.from('mata_kuliah').select('id, kode, nama, sks, kurikulum!inner(prodi_id)').eq('kurikulum.prodi_id', aktif.id)
    : supabase.from('mata_kuliah').select('id, kode, nama, sks')
  const { data, error } = await query.order('kode', { ascending: true })

  const listMatkul: MataKuliah[] = data || []

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold text-black">Data Mata Kuliah</h1>
        <p className="text-sm text-gray-600">Daftar mata kuliah yang terdaftar di sistem.</p>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 text-black font-bold w-16 text-center">No</th>
              <th className="p-3 text-black font-bold w-32">Kode</th>
              <th className="p-3 text-black font-bold">Nama Mata Kuliah</th>
              <th className="p-3 text-black font-bold w-24 text-center">SKS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {listMatkul.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-gray-500">
                  {error ? 'Gagal memuat data mata kuliah.' : 'Belum ada data mata kuliah.'}
                </td>
              </tr>
            ) : (
              listMatkul.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center text-black font-medium">{index + 1}</td>
                  <td className="p-3 font-semibold text-black">{item.kode}</td>
                  <td className="p-3 text-black font-medium">{item.nama}</td>
                  <td className="p-3 text-center text-black">{item.sks ?? '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
