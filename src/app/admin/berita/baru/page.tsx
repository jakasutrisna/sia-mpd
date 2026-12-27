import { createClient } from '@/src/utils/supabase/server'
import FormBerita from '@/src/components/FormBerita'
import { daftarKategori, hariIniWIB } from '@/src/utils/berita'

export default async function TulisBeritaPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('berita').select('daftar_kategori')

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 text-black">
      <h1 className="text-2xl font-bold border-b pb-4">Tulis Berita</h1>
      <FormBerita kategori={daftarKategori(data ?? [])} hariIni={hariIniWIB()} />
    </div>
  )
}
