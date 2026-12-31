import { createClient } from '@/src/utils/supabase/server'
import { ambilProdi } from '@/src/utils/prodiServer'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const { aktif } = await ambilProdi()
  const jumlah = (tabel: 'dosen' | 'penelitian' | 'pkm') => {
    const query = supabase.from(tabel).select('*', { count: 'exact', head: true })
    return aktif ? query.eq('prodi_id', aktif.id) : query
  }

  // Ambil jumlah data, mengikuti prodi yang dipilih di kepala panel
  const [{ count: totalDosen }, { count: totalPenelitian }, { count: totalPkm }] = await Promise.all([
    jumlah('dosen'),
    jumlah('penelitian'),
    jumlah('pkm'),
  ])

  return (
    <div className="space-y-6 text-black">
      <h1 className="text-2xl font-bold">Dashboard Summary</h1>

      {/* Grid Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Dosen</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">{totalDosen || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mata Kuliah</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">0</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kelas Aktif</p>
          <p className="text-3xl font-extrabold text-purple-600 mt-2">0</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Penelitian</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">{totalPenelitian || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">PKM</p>
          <p className="text-3xl font-extrabold text-rose-600 mt-2">{totalPkm || 0}</p>
        </div>
      </div>
    </div>
  )
}