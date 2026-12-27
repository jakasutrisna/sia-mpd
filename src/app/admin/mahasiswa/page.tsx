import { createClient } from '@/src/utils/supabase/server'
import { ambilSemuaMahasiswa } from '@/src/utils/ambilMahasiswa'
import MahasiswaClient from '@/src/components/MahasiswaClient'

export default async function MahasiswaPage() {
  const supabase = await createClient()
  const [mahasiswa, prodi] = await Promise.all([
    ambilSemuaMahasiswa(supabase),
    supabase.from('master_prodi').select('id, kode, nama').order('kode', { ascending: true }),
  ])

  const error = mahasiswa.error ?? prodi.error

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 text-black">
      <div>
        <h1 className="text-2xl font-bold">Data Mahasiswa</h1>
        <p className="text-sm text-gray-600">
          Mahasiswa di sini bisa dipilih sebagai anggota Penelitian dan PKM.
        </p>
      </div>

      {error ? (
        <p className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-sm">
          Data mahasiswa gagal dibaca: {error.message}
        </p>
      ) : (
        <MahasiswaClient listMahasiswa={mahasiswa.data} listProdi={prodi.data || []} />
      )}
    </div>
  )
}
