import { createClient } from '@/src/utils/supabase/server'
import FakultasClient from '@/src/components/FakultasClient'

export default async function FakultasPage() {
  const supabase = await createClient()

  // Ambil data fakultas diurutkan dari kode terbaru
  const { data: listFakultas } = await supabase
    .from('master_fakultas')
    .select('*')
    .order('kode', { ascending: true })

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold text-black">Master Data Fakultas</h1>
        <p className="text-sm text-gray-600">
          Kelola data fakultas dan unit pengelola program studi (UPPS).
        </p>
      </div>

      <FakultasClient listFakultas={listFakultas || []} />
    </div>
  )
}