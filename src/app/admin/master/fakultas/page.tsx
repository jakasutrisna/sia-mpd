import { createClient } from '@/src/utils/supabase/server'
import FakultasClient, { type Fakultas } from '@/src/components/FakultasClient'

export default async function FakultasPage() {
  const supabase = await createClient()

  const [fakultas, dosen] = await Promise.all([
    supabase
      .from('master_fakultas')
      .select('id, kode, nama, jabatan_pimpinan, pimpinan_id, pimpinan:dosen(nama)')
      .order('kode', { ascending: true })
      .overrideTypes<Fakultas[], { merge: false }>(),
    supabase.from('dosen').select('id, nama').order('nama', { ascending: true }),
  ])

  const error = fakultas.error ?? dosen.error

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold text-black">Master Data Fakultas</h1>
        <p className="text-sm text-gray-600">
          Data fakultas dan unit pengelola program studi (UPPS).
        </p>
      </div>

      {error ? (
        <p className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-sm">
          Data fakultas gagal dibaca: {error.message}
        </p>
      ) : (
        <FakultasClient listFakultas={fakultas.data || []} listDosen={dosen.data || []} />
      )}
    </div>
  )
}